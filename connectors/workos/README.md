# WorkOS

Read-only lookups for agents that sign people in with AuthKit.

| Route | Documentation |
| --- | --- |
| `GET /organizations`, `GET /organizations/:id` | https://workos.com/docs/reference/organization |
| `GET /user_management/users`, `GET /user_management/users/:id` | https://workos.com/docs/reference/authkit/user |
| `GET /user_management/organization_memberships`, `GET /user_management/organization_memberships/:id` | https://workos.com/docs/reference/authkit/organization-membership |
| `GET /events` | https://workos.com/docs/reference/events |

The probe lists one organization. It answers 200 with an empty `data` array in a new environment, so it works before the first organization exists. A wrong key answers 401 with `{"message": "Unauthorized"}`.

Nothing that writes is forwarded. The sign-in itself needs no key: AuthKit's public client flow uses PKCE, and the code is exchanged at `POST /user_management/authenticate` directly.
