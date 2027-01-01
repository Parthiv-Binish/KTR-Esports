# KTR Esports — first super-admin bootstrap

The first account is always created as a normal player. There is no public endpoint or UI that can grant administrative permissions.

After the owner has signed up through the KTR sign-in page, open the KTR Neon project's SQL editor and verify the exact owner account:

~~~sql
SELECT id, name, email
FROM neon_auth."user"
WHERE lower(email) = lower('<your verified sign-up email>');
~~~

Check that the returned row is the account you control. Then grant the super-admin role using the returned ID:

~~~sql
INSERT INTO public.user_roles (user_id, role)
VALUES ('<verified-user-id>', 'super_admin')
ON CONFLICT (user_id)
DO UPDATE SET role = 'super_admin', updated_at = now();
~~~

Do not paste credentials into chat or expose this operation through an API. Record the owner, timestamp and reason in the platform change record. Once promoted, sign out and back in, then open the admin control centre.
