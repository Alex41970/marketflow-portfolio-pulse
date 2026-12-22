-- Names and phone typed at registration, copied onto client records created before those fields existed
UPDATE public.profiles p
SET first_name = coalesce(nullif(trim(p.first_name), ''), nullif(left(trim(u.raw_user_meta_data->>'first_name'), 100), '')),
    last_name  = coalesce(nullif(trim(p.last_name), ''),  nullif(left(trim(u.raw_user_meta_data->>'last_name'), 100), '')),
    phone      = coalesce(nullif(trim(p.phone), ''),      nullif(left(trim(u.raw_user_meta_data->>'phone'), 40), ''))
FROM auth.users u
WHERE u.id = p.id
  AND (nullif(trim(p.first_name), '') IS NULL OR nullif(trim(p.last_name), '') IS NULL OR nullif(trim(p.phone), '') IS NULL);
