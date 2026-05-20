"""
INTRINSIC: Private NRC Keystroke Classification (reference implementation).

Based on the approach by Sebastian Alexis (ISEF 2025, Systems Software).
Replaces ML classifiers with Normalized Relative Compression (NRC) over
PPM (Prediction by Partial Matching) language models.

Core idea:
  - Tokenize keystroke events into 4-char tokens (destructive/lossy on purpose)
  - Train a PPM model per user on the tokens
  - Authenticate by measuring bidirectional NRC:
      forward = -log2 P(test_tokens | user_model) / |test|
      reverse = -log2 P(user_tokens | test_model) / |user_tokens|
  - Genuine match compresses efficiently in BOTH directions
"""

import math
import random
from collections import defaultdict, Counter
from dataclasses import dataclass
from typing import List, Dict, Optional


# ---------------------------------------------------------------------------
# Data model
# ---------------------------------------------------------------------------

@dataclass
class KeystrokeEvent:
    """Raw keystroke: which key, when pressed (ms), when released (ms)."""
    keycode: int
    press_time: float
    release_time: float

    @property
    def dwell(self) -> float:
        return self.release_time - self.press_time


# ---------------------------------------------------------------------------
# Tokenization: destructive mapping to 4-character tokens
# ---------------------------------------------------------------------------

def _key_class(keycode: int) -> str:
    """Coarse class character: vowel/consonant/digit/space/other."""
    if 65 <= keycode <= 90 or 97 <= keycode <= 122:
        c = chr(keycode).lower()
        return "V" if c in "aeiou" else "C"
    if 48 <= keycode <= 57:
        return "D"
    if keycode == 32:
        return "S"
    return "P"


def _quantile_edges(values: List[float], n_bins: int) -> List[float]:
    """n_bins - 1 thresholds based on quantiles of `values`."""
    if not values:
        return []
    s = sorted(values)
    return [s[min(len(s) - 1, int(len(s) * i / n_bins))] for i in range(1, n_bins)]


def _bucket(value: float, edges: List[float]) -> int:
    for i, e in enumerate(edges):
        if value < e:
            return i
    return len(edges)


def tokenize(events: List[KeystrokeEvent],
             dwell_bins: int = 10,
             flight_bins: int = 10,
             dwell_edges: Optional[List[float]] = None,
             flight_edges: Optional[List[float]] = None) -> str:
    """
    Convert keystroke events to a string of 4-character tokens.

    Token layout (per keystroke):
      char[0] = coarse key class      (V/C/D/S/P)
      char[1] = keycode bucket A..Z   (keycode % 26)
      char[2] = dwell time bucket     (A + bin index)
      char[3] = flight time bucket    (A + bin index)

    If dwell_edges / flight_edges are None, they are computed from `events`.
    For enrollment + authentication consistency you can compute edges once
    on enrollment data and reuse them at auth time.
    """
    if not events:
        return ""

    dwells = [e.dwell for e in events]
    flights = [events[i].press_time - events[i - 1].release_time
               for i in range(1, len(events))]

    if dwell_edges is None:
        dwell_edges = _quantile_edges(dwells, dwell_bins)
    if flight_edges is None:
        flight_edges = _quantile_edges(flights, flight_bins) if flights else []

    out = []
    prev_release = None
    for e in events:
        c1 = _key_class(e.keycode)
        c2 = chr(ord("A") + (e.keycode % 26))
        c3 = chr(ord("A") + _bucket(e.dwell, dwell_edges))
        if prev_release is None:
            c4 = "A"
        else:
            flight = e.press_time - prev_release
            c4 = chr(ord("A") + _bucket(flight, flight_edges))
        out.append(c1 + c2 + c3 + c4)
        prev_release = e.release_time

    return "".join(out)


# ---------------------------------------------------------------------------
# PPM-C language model
# ---------------------------------------------------------------------------

class PPMModel:
    """
    Prediction by Partial Matching, variant C.

    For each context length 0..max_order keep:
      counts[ctx][sym] -> int
      totals[ctx]      -> int

    P(sym | ctx) blends across context lengths via escape probability
    until the symbol is found (or hits uniform fallback).
    """

    def __init__(self, max_order: int = 4, alphabet_size: int = 256):
        self.max_order = max_order
        self.alphabet_size = alphabet_size
        self.counts: Dict[str, Counter] = defaultdict(Counter)
        self.totals: Dict[str, int] = defaultdict(int)

    def train(self, text: str) -> None:
        for i, c in enumerate(text):
            for order in range(min(i, self.max_order) + 1):
                ctx = text[i - order:i] if order > 0 else ""
                self.counts[ctx][c] += 1
                self.totals[ctx] += 1

    def _prob(self, context: str, symbol: str) -> float:
        """PPM-C blended probability with escape mechanism."""
        escape_acc = 1.0
        for order in range(min(len(context), self.max_order), -1, -1):
            ctx = context[len(context) - order:] if order > 0 else ""
            if ctx in self.counts:
                seen = self.counts[ctx]
                total = self.totals[ctx]
                unique = len(seen)
                if symbol in seen:
                    p_sym = seen[symbol] / (total + unique)
                    return escape_acc * p_sym
                # PPM-C escape: unique / (total + unique)
                escape_acc *= unique / (total + unique)
        # Fallback: uniform over alphabet
        return escape_acc / self.alphabet_size

    def code_length_bits(self, text: str) -> float:
        """Total bits to encode `text` under this model."""
        bits = 0.0
        for i, c in enumerate(text):
            ctx = text[max(0, i - self.max_order):i]
            p = self._prob(ctx, c)
            bits += -math.log2(max(p, 1e-30))
        return bits


# ---------------------------------------------------------------------------
# NRC + Authentication
# ---------------------------------------------------------------------------

def nrc(text: str, model: PPMModel) -> float:
    """Normalized Relative Compression: bits per symbol. Lower = more similar."""
    if not text:
        return float("inf")
    return model.code_length_bits(text) / len(text)


@dataclass
class UserProfile:
    user_id: str
    model: PPMModel
    tokens: str
    dwell_edges: List[float]
    flight_edges: List[float]


class IntrinsicAuthenticator:
    def __init__(self, max_order: int = 4):
        self.max_order = max_order
        self.profiles: Dict[str, UserProfile] = {}

    def enroll(self, user_id: str, events: List[KeystrokeEvent]) -> None:
        dwells = [e.dwell for e in events]
        flights = [events[i].press_time - events[i - 1].release_time
                   for i in range(1, len(events))]
        dwell_edges = _quantile_edges(dwells, 10)
        flight_edges = _quantile_edges(flights, 10) if flights else []
        tokens = tokenize(events, dwell_edges=dwell_edges, flight_edges=flight_edges)

        model = PPMModel(max_order=self.max_order)
        model.train(tokens)

        self.profiles[user_id] = UserProfile(
            user_id=user_id,
            model=model,
            tokens=tokens,
            dwell_edges=dwell_edges,
            flight_edges=flight_edges,
        )

    def authenticate(self, events: List[KeystrokeEvent],
                     claimed_user: Optional[str] = None) -> Dict:
        """
        Score the sample against every enrolled user using bidirectional NRC.
        Returns ranking, per-user forward/reverse scores, top match and confidence.
        """
        # Build a separate tokenization per candidate (using THEIR edges) for
        # forward direction so we measure compatibility under their quantization.
        forward = {}
        reverse = {}

        # Single tokenization with the sample's own edges, used for reverse model
        test_tokens_self = tokenize(events)
        test_model = PPMModel(max_order=self.max_order)
        test_model.train(test_tokens_self)

        for uid, prof in self.profiles.items():
            test_tokens_under_user = tokenize(
                events,
                dwell_edges=prof.dwell_edges,
                flight_edges=prof.flight_edges,
            )
            forward[uid] = nrc(test_tokens_under_user, prof.model)
            reverse[uid] = nrc(prof.tokens, test_model)

        combined = {
            uid: math.sqrt(forward[uid] * reverse[uid])
            for uid in self.profiles
        }
        ranked = sorted(combined.items(), key=lambda kv: kv[1])
        best_uid, best_score = ranked[0]
        if len(ranked) > 1:
            gap = (ranked[1][1] - best_score) / max(best_score, 1e-9)
        else:
            gap = float("inf")

        result = {
            "best_match": best_uid,
            "best_score": best_score,
            "confidence": gap,
            "ranking": ranked,
            "forward": forward,
            "reverse": reverse,
        }
        if claimed_user is not None:
            result["accept"] = (best_uid == claimed_user)
        return result


# ---------------------------------------------------------------------------
# Synthetic demo
# ---------------------------------------------------------------------------

def synthesize_user(seed: int, n_chars: int = 600) -> List[KeystrokeEvent]:
    """Make a fake user with a personal dwell/flight distribution."""
    rng = random.Random(seed)
    phrase = "the quick brown fox jumps over the lazy dog " * 30
    dwell_mean = rng.uniform(60, 160)         # personal "heaviness"
    flight_mean = rng.uniform(40, 130)        # personal "tempo"
    dwell_sd = dwell_mean * 0.15
    flight_sd = flight_mean * 0.20

    events = []
    t = 0.0
    for c in phrase[:n_chars]:
        flight = max(5.0, rng.gauss(flight_mean, flight_sd))
        dwell = max(20.0, rng.gauss(dwell_mean, dwell_sd))
        t += flight
        events.append(KeystrokeEvent(ord(c), t, t + dwell))
        t += dwell
    return events


def demo():
    auth = IntrinsicAuthenticator(max_order=4)
    users = ["alice", "bob", "carol", "dave", "erin"]
    seeds = {u: i * 137 + 7 for i, u in enumerate(users)}

    for u in users:
        auth.enroll(u, synthesize_user(seeds[u], n_chars=600))

    print("=" * 70)
    print("Identification test (no claimed user) — should rank true user first")
    print("=" * 70)
    for true_user in users:
        sample = synthesize_user(seeds[true_user], n_chars=200)
        r = auth.authenticate(sample)
        ok = "✓" if r["best_match"] == true_user else "✗"
        print(f"{ok} true={true_user:<6} predicted={r['best_match']:<6} "
              f"score={r['best_score']:.3f} confidence={r['confidence']:.1%}")

    print()
    print("=" * 70)
    print("Impostor test — alice's model vs. bob's typing")
    print("=" * 70)
    impostor_sample = synthesize_user(seeds["bob"], n_chars=200)
    r = auth.authenticate(impostor_sample, claimed_user="alice")
    print(f"Claimed: alice, actually bob")
    print(f"Best match: {r['best_match']}, accepted-as-alice: {r['accept']}")
    print(f"Forward NRC: alice={r['forward']['alice']:.3f}, bob={r['forward']['bob']:.3f}")
    print(f"Reverse NRC: alice={r['reverse']['alice']:.3f}, bob={r['reverse']['bob']:.3f}")


if __name__ == "__main__":
    demo()
