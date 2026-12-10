# Asana

Community submission (`owner: community`), not submitted by Asana.

## Docs

- Authentication: https://developers.asana.com/docs/personal-access-token and
  https://developers.asana.com/docs/authentication. Base URL
  `https://app.asana.com` (all REST routes sit under `/api/1.0`, per
  https://developers.asana.com/reference/rest-api-reference),
  `Authorization: Bearer <token>`. Users create personal access tokens (PATs)
  in the Asana developer console at https://app.asana.com/0/my-apps. PATs are
  opaque, persistent by default (unless restricted by Enterprise+ admin
  controls), and carry the exact permissions of the Asana user who generated
  them with no granular scopes. Asana's official MCP server uses OAuth and is
  out of scope for a single-key connector. Standard commercial workspaces in
  all data residency regions (US, EU, Japan, Australia) use `app.asana.com`;
  Asana Gov (FedRAMP) uses `app.asana-gov.com` and is not covered
  (https://help.asana.com/s/article/asana-ip-address-ranges-and-hostnames).
- Headers: `Retry-After` (429 wait seconds) and `Asana-Change` (upcoming
  deprecation notices) are forwarded on responses; `Asana-Enable` and
  `Asana-Disable` (per-request deprecation feature opt-in/out) are forwarded on
  requests. See https://developers.asana.com/docs/deprecations.
- Probe: `GET /api/1.0/users/me`, [Get a user](https://developers.asana.com/reference/getuser)
  (using the documented special identifier `me`). It is Asana's canonical
  authentication check from the PAT guide, is read-only and free, and returns
  `{"data": {"gid": "...", "resource_type": "user", "name": "...", ...}}`.
  Asserts `data` is an object, `data.gid` is non-empty text,
  `data.resource_type` equals `"user"`, `data.name` is a string, and `errors`
  (Asana's top-level error array) is absent. A wrong or missing token returns
  HTTP 401, so no `errors` rule is needed. `/api/1.0/users/me` is matched by
  `GET /api/1.0/users/:user_gid` rather than listed as a separate literal
  route, because listing `/api/1.0/users/me` literally would reserve `me` at
  that segment position and block `/api/1.0/users/me/teams`,
  `/api/1.0/users/me/favorites` and `/api/1.0/users/me/user_task_list`.
- Routes, each listed by method from Asana's official OpenAPI specification
  (https://raw.githubusercontent.com/Asana/openapi/master/defs/asana_oas.yaml):

  | Route | Docs |
  | --- | --- |
  | `GET /api/1.0/users` | [Get multiple users](https://developers.asana.com/reference/getusers) |
  | `GET /api/1.0/users/:user_gid` | [Get a user](https://developers.asana.com/reference/getuser) (also matches `me` for the probe) |
  | `GET /api/1.0/users/:user_gid/favorites` | [Get a user's favorites](https://developers.asana.com/reference/getfavoritesforuser) |
  | `GET /api/1.0/users/:user_gid/teams` | [Get teams for a user](https://developers.asana.com/reference/getteamsforuser) |
  | `GET /api/1.0/users/:user_gid/user_task_list` | [Get a user's task list](https://developers.asana.com/reference/getusertasklistforuser) |
  | `GET /api/1.0/user_task_lists/:user_task_list_gid` | [Get a user task list](https://developers.asana.com/reference/getusertasklist) |
  | `GET /api/1.0/user_task_lists/:user_task_list_gid/tasks` | [Get tasks from a user task list](https://developers.asana.com/reference/gettasksforusertasklist) |
  | `GET /api/1.0/workspaces` | [Get multiple workspaces](https://developers.asana.com/reference/getworkspaces) |
  | `GET /api/1.0/workspaces/:workspace_gid` | [Get a workspace](https://developers.asana.com/reference/getworkspace) |
  | `GET /api/1.0/workspaces/:workspace_gid/users` | [Get users in a workspace](https://developers.asana.com/reference/getusersforworkspace) |
  | `GET /api/1.0/workspaces/:workspace_gid/teams` | [Get teams in a workspace](https://developers.asana.com/reference/getteamsforworkspace) |
  | `GET /api/1.0/workspaces/:workspace_gid/projects` | [Get all projects in a workspace](https://developers.asana.com/reference/getprojectsforworkspace) |
  | `GET /api/1.0/workspaces/:workspace_gid/projects/search` | [Search projects in a workspace](https://developers.asana.com/reference/searchprojectsforworkspace) (requires premium access in the workspace) |
  | `GET /api/1.0/workspaces/:workspace_gid/tasks/search` | [Search tasks in a workspace](https://developers.asana.com/reference/searchtasksforworkspace) (requires premium access in the workspace) |
  | `GET /api/1.0/workspaces/:workspace_gid/tasks/custom_id/:custom_id` | [Get a task for a given custom ID](https://developers.asana.com/reference/gettaskforcustomid) |
  | `GET /api/1.0/workspaces/:workspace_gid/tags` | [Get tags in a workspace](https://developers.asana.com/reference/gettagsforworkspace) |
  | `GET /api/1.0/workspaces/:workspace_gid/custom_fields` | [Get a workspace's custom fields](https://developers.asana.com/reference/getcustomfieldsforworkspace) |
  | `GET /api/1.0/workspaces/:workspace_gid/typeahead` | [Get objects via typeahead](https://developers.asana.com/reference/typeaheadforworkspace) |
  | `GET /api/1.0/teams/:team_gid` | [Get a team](https://developers.asana.com/reference/getteam) |
  | `GET /api/1.0/teams/:team_gid/projects` | [Get a team's projects](https://developers.asana.com/reference/getprojectsforteam) |
  | `GET /api/1.0/teams/:team_gid/users` | [Get users in a team](https://developers.asana.com/reference/getusersforteam) |
  | `GET /api/1.0/projects` | [Get multiple projects](https://developers.asana.com/reference/getprojects) |
  | `GET /api/1.0/projects/:project_gid` | [Get a project](https://developers.asana.com/reference/getproject) |
  | `GET /api/1.0/projects/:project_gid/task_counts` | [Get task count of a project](https://developers.asana.com/reference/gettaskcountsforproject) |
  | `GET /api/1.0/projects/:project_gid/sections` | [Get sections in a project](https://developers.asana.com/reference/getsectionsforproject) |
  | `GET /api/1.0/projects/:project_gid/tasks` | [Get tasks from a project](https://developers.asana.com/reference/gettasksforproject) |
  | `GET /api/1.0/projects/:project_gid/custom_field_settings` | [Get a project's custom fields](https://developers.asana.com/reference/getcustomfieldsettingsforproject) |
  | `GET /api/1.0/project_briefs/:project_brief_gid` | [Get a project brief](https://developers.asana.com/reference/getprojectbrief) |
  | `GET /api/1.0/status_updates` | [Get status updates from an object](https://developers.asana.com/reference/getstatusesforobject) |
  | `GET /api/1.0/status_updates/:status_update_gid` | [Get a status update](https://developers.asana.com/reference/getstatus) |
  | `GET /api/1.0/sections/:section_gid` | [Get a section](https://developers.asana.com/reference/getsection) |
  | `GET /api/1.0/sections/:section_gid/tasks` | [Get tasks from a section](https://developers.asana.com/reference/gettasksforsection) |
  | `POST /api/1.0/sections/:section_gid/addTask` | [Add task to section](https://developers.asana.com/reference/addtaskforsection) |
  | `GET /api/1.0/tasks` | [Get multiple tasks](https://developers.asana.com/reference/gettasks) |
  | `POST /api/1.0/tasks` | [Create a task](https://developers.asana.com/reference/createtask) |
  | `GET /api/1.0/tasks/:task_gid` | [Get a task](https://developers.asana.com/reference/gettask) |
  | `PUT /api/1.0/tasks/:task_gid` | [Update a task](https://developers.asana.com/reference/updatetask) (partial update; unspecified fields stay unchanged) |
  | `GET /api/1.0/tasks/:task_gid/subtasks` | [Get subtasks from a task](https://developers.asana.com/reference/getsubtasksfortask) |
  | `POST /api/1.0/tasks/:task_gid/subtasks` | [Create a subtask](https://developers.asana.com/reference/createsubtaskfortask) |
  | `POST /api/1.0/tasks/:task_gid/setParent` | [Set the parent of a task](https://developers.asana.com/reference/setparentfortask) |
  | `GET /api/1.0/tasks/:task_gid/projects` | [Get projects a task is in](https://developers.asana.com/reference/getprojectsfortask) |
  | `POST /api/1.0/tasks/:task_gid/addProject` | [Add a project to a task](https://developers.asana.com/reference/addprojectfortask) |
  | `POST /api/1.0/tasks/:task_gid/removeProject` | [Remove a project from a task](https://developers.asana.com/reference/removeprojectfortask) |
  | `GET /api/1.0/tasks/:task_gid/tags` | [Get a task's tags](https://developers.asana.com/reference/gettagsfortask) |
  | `POST /api/1.0/tasks/:task_gid/addTag` | [Add a tag to a task](https://developers.asana.com/reference/addtagfortask) |
  | `POST /api/1.0/tasks/:task_gid/removeTag` | [Remove a tag from a task](https://developers.asana.com/reference/removetagfortask) |
  | `GET /api/1.0/tasks/:task_gid/dependencies` | [Get dependencies from a task](https://developers.asana.com/reference/getdependenciesfortask) |
  | `POST /api/1.0/tasks/:task_gid/addDependencies` | [Set dependencies for a task](https://developers.asana.com/reference/adddependenciesfortask) |
  | `POST /api/1.0/tasks/:task_gid/removeDependencies` | [Unlink dependencies from a task](https://developers.asana.com/reference/removedependenciesfortask) |
  | `GET /api/1.0/tasks/:task_gid/dependents` | [Get dependents from a task](https://developers.asana.com/reference/getdependentsfortask) |
  | `POST /api/1.0/tasks/:task_gid/addDependents` | [Set dependents for a task](https://developers.asana.com/reference/adddependentsfortask) |
  | `POST /api/1.0/tasks/:task_gid/removeDependents` | [Unlink dependents from a task](https://developers.asana.com/reference/removedependentsfortask) |
  | `GET /api/1.0/tasks/:task_gid/stories` | [Get stories from a task](https://developers.asana.com/reference/getstoriesfortask) |
  | `POST /api/1.0/tasks/:task_gid/stories` | [Create a story on a task](https://developers.asana.com/reference/createstoryfortask) |
  | `GET /api/1.0/stories/:story_gid` | [Get a story](https://developers.asana.com/reference/getstory) |
  | `GET /api/1.0/tags` | [Get multiple tags](https://developers.asana.com/reference/gettags) |
  | `GET /api/1.0/tags/:tag_gid` | [Get a tag](https://developers.asana.com/reference/gettag) |
  | `GET /api/1.0/tags/:tag_gid/tasks` | [Get tasks from a tag](https://developers.asana.com/reference/gettasksfortag) |
  | `GET /api/1.0/custom_fields/:custom_field_gid` | [Get a custom field](https://developers.asana.com/reference/getcustomfield) |
  | `GET /api/1.0/attachments` | [Get attachments from an object](https://developers.asana.com/reference/getattachmentsforobject) |
  | `GET /api/1.0/attachments/:attachment_gid` | [Get an attachment](https://developers.asana.com/reference/getattachment) |
  | `GET /api/1.0/portfolios` | [Get multiple portfolios](https://developers.asana.com/reference/getportfolios) |
  | `GET /api/1.0/portfolios/:portfolio_gid` | [Get a portfolio](https://developers.asana.com/reference/getportfolio) |
  | `GET /api/1.0/portfolios/:portfolio_gid/items` | [Get portfolio items](https://developers.asana.com/reference/getitemsforportfolio) |
  | `GET /api/1.0/portfolios/:portfolio_gid/custom_field_settings` | [Get a portfolio's custom fields](https://developers.asana.com/reference/getcustomfieldsettingsforportfolio) |
  | `GET /api/1.0/goals` | [Get goals](https://developers.asana.com/reference/getgoals) |
  | `GET /api/1.0/goals/:goal_gid` | [Get a goal](https://developers.asana.com/reference/getgoal) |
  | `GET /api/1.0/goals/:goal_gid/parentGoals` | [Get parent goals from a goal](https://developers.asana.com/reference/getparentgoalsforgoal) |
  | `GET /api/1.0/goals/:goal_gid/custom_field_settings` | [Get a goal's custom fields](https://developers.asana.com/reference/getcustomfieldsettingsforgoal) |
  | `GET /api/1.0/goal_relationships` | [Get goal relationships](https://developers.asana.com/reference/getgoalrelationships) |
  | `GET /api/1.0/time_periods` | [Get time periods](https://developers.asana.com/reference/gettimeperiods) |
  | `GET /api/1.0/time_periods/:time_period_gid` | [Get a time period](https://developers.asana.com/reference/gettimeperiod) |

  All GIDs are numeric strings and custom IDs are shortcodes like `PROJ-123`;
  both fit the default `:param` rule (`[A-Za-z0-9_-]+`). User emails in
  `/api/1.0/users/:user_gid` do not pass the default rule; callers use `me` or
  the user's numeric GID.
- Errors (https://developers.asana.com/docs/errors): `{"errors": [{"message": "...", "help": "..."}]}`
  (plus `phrase` on 500 errors). Statuses: 400 (missing/malformed parameter),
  401 (invalid or missing token, or app disabled in workspace), 402 (premium
  feature on a free workspace), 403 (forbidden object or property), 404
  (unknown route or object), 429 (rate limit, with `Retry-After`), 451 (legal
  block), 500 (server error).
- Rate limits (https://developers.asana.com/docs/rate-limits): per token,
  150 requests/minute on free domains and 1,500 requests/minute on paid
  domains; 60 requests/minute on workspace search; 50 concurrent `GET` requests
  and 15 concurrent writes; plus a per-minute graph-traversal cost quota.
  Pagination (https://developers.asana.com/docs/pagination): `limit` up to 100
  and `offset` from `next_page.offset` (except workspace search endpoints,
  which take `limit` up to 100 without `offset` pagination, and `typeahead`,
  which takes `count` without `offset`); unpaginated calls on large projects can
  truncate or time out, so examples use `limit` and `opt_fields` to stay well
  under the gateway's 120-second header timeout.
- Left out on purpose:
  - `POST /api/1.0/batch` (Batch API): accepts arbitrary relative paths and
    HTTP methods inside the JSON body, which would bypass `allowed_paths`.
  - All `DELETE` routes (tasks, projects, sections, stories, tags, attachments,
    custom fields, portfolios, goals, webhooks): destructive.
  - User, team, workspace, membership, role and access-request management
    (`PUT /users/:gid`, `PUT /workspaces/:gid`, `addUser`/`removeUser`,
    `POST`/`PUT /teams`, `memberships`, `team_memberships`,
    `workspace_memberships`, `project_memberships`, `portfolio_memberships`,
    `access_requests`, `roles`, `ooo_entries`): member, user and account
    management.
  - Webhooks (`/webhooks*`): would forward workspace events to an arbitrary
    external URL.
  - Rule triggers (`POST /rule_triggers/:gid/run`): runs arbitrary workspace
    automations.
  - Audit logs, AI Studio usage and exports
    (`/workspaces/:gid/audit_log_events`, `/workspaces/:gid/ai_studio/*`,
    `/organization_exports*`, `/exports/graph`, `/exports/resource`): admin,
    billing/usage and bulk-exfiltration surfaces (and exports share the
    5-concurrent-job cap).
  - Budgets, rates, allocations, time tracking and timesheet approvals:
    financial/billing and HR-sensitive data and writes.
  - Creating or updating projects, sections (other than `addTask`), tags,
    custom fields, portfolios, goals, briefs and status updates (and
    `addFollowers`/`removeFollowers` on tasks): structural changes and
    team-wide notifications.
  - Templates, duplication jobs, rollups and `/jobs/:gid`: bulk creation and
    shared 5-concurrent-job cap.
  - Deprecated `/project_statuses*` endpoints (replaced by `/status_updates*`).
  - Attachment uploads (`POST /attachments`), sync event polling (`/events`,
    `/workspaces/:gid/events`), Asana Command, Agents, Tables/Records, Custom
    types, Notifications and Reactions: specialized or non-core surfaces.

## Verification

On 2026-12-10:

- `BOGUS=not-a-real-key node scripts/probe.mjs asana --key-env BOGUS` returned
  HTTP 401 `{"errors":[{"message":"Not Authorized","help":"For more information on API status codes and how to handle them, read the docs on errors: https://developers.asana.com/docs/errors"}]}`
  and was classified `invalid_api_key`. Missing `Authorization` and empty
  `Authorization: Bearer ` also returned HTTP 401 with the same body.
- Every allowed path and method above answered HTTP 401 with the made-up token
  using placeholder GID `12345` (and `PROJ-1` for `:custom_id`). As negative
  controls with the same token, `GET /api/1.0/nonexistent_route_check`,
  `GET /api/1.0/tasks/12345/nonexistent`,
  `POST /api/1.0/tasks/12345/nonexistent` and
  `GET /api/1.0/projects/12345/nonexistent` all answered HTTP 404
  `{"errors":[{"message":"No matching route for request",...}]}`, confirming
  that Asana validates the route path before authentication. Note that
  `DELETE /api/1.0/users/me` and `POST /api/1.0/workspaces` also answered 401,
  so Asana checks HTTP methods after authentication; each allowed method was
  verified directly against Asana's official OpenAPI spec (`asana_oas.yaml`)
  and its live reference page on `developers.asana.com`.
- The probe has not been run with a real Asana PAT; the `probe.expect`
  assertions follow the documented `UserResponse` schema from
  `developers.asana.com/reference/getuser` (`asana_oas.yaml`). No fixture is
  recorded.
- `node scripts/check-connectors.mjs asana` and the ajv schema check pass.

## Icons

Both icons use the Asana three-dot mark from Simple Icons
(https://simpleicons.org/?q=asana, `icons/asana.svg`, CC0 1.0 for the SVG
file). `icon.svg` fills it with Asana Coral `#FF584A` from Asana's FY27 Brand
Guidelines (https://asana.com/brand); `mark.svg` is the same path in
`currentColor`. Asana and the Asana logo are trademarks of Asana, Inc., used
here to identify the service; no licence is claimed.
