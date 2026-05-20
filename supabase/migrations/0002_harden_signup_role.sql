-- Harden new-user role assignment.
--
-- The signup form previously let a user pick their own role, and the trigger
-- trusted raw_user_meta_data->>'role'. A crafted sign-up request could still
-- set that field directly. New accounts must ALWAYS be 'student' — judge and
-- admin roles are granted only by an admin afterwards (UPDATE on profiles).
--
-- create or replace swaps the function body; the existing
-- on_auth_user_created trigger keeps pointing at it, so no trigger change is
-- needed.

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, display_name, role)
  values (new.id,
          coalesce(new.raw_user_meta_data->>'display_name', new.email),
          'student');
  return new;
end; $$;
