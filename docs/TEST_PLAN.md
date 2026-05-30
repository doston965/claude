# TYBT — Test Plan

Each feature is verified against six scenarios:

| # | Scenario         | Trigger                                  | Expected |
| - | ---------------- | ---------------------------------------- | -------- |
| 1 | Happy path       | Correct data                             | 200/201/204 |
| 2 | Validation error | Missing / malformed fields               | 400      |
| 3 | Auth error       | No token / expired token                 | 401      |
| 4 | Role error       | Wrong role for the action                | 403      |
| 5 | Not found        | Unknown resource id                      | 404      |
| 6 | Conflict         | Duplicate unique value / FK still in use | 409      |

> All requests target `http://localhost:3000/api/v1`. Protected requests need
> `Authorization: Bearer <token>` obtained from `POST /auth/login`.

---

## 1. Authentication

| Case | Request | Expected |
| ---- | ------- | -------- |
| Happy path | `POST /auth/login` `{ "username":"admin","password":"admin1234" }` | `200` + `{ token, user }` |
| Validation | `POST /auth/login` `{ "username":"ad" }` | `400` |
| Bad credentials | `POST /auth/login` `{ "username":"admin","password":"wrong123" }` | `401` |
| Current user | `GET /auth/me` with valid token | `200` + user |
| No token | `GET /auth/me` without header | `401` |
| Rate limit | 6× `POST /auth/login` within a minute | `429` on the 6th |

## 2. Doctors

| Case | Request | Role | Expected |
| ---- | ------- | ---- | -------- |
| List | `GET /doctors` | any | `200` |
| Search | `GET /doctors?search=Karimova` | any | `200`, filtered |
| Create (happy) | `POST /doctors` valid body | admin | `201` |
| Create (validation) | `POST /doctors` `{ "first_name":"A" }` | admin | `400` |
| Create (role) | `POST /doctors` valid body | clinician/receptionist | `403` |
| Update | `PUT /doctors/1` valid body | admin | `200` |
| Update (not found) | `PUT /doctors/9999` | admin | `404` |
| Delete (conflict) | `DELETE /doctors/1` (has patients) | admin | `409` |
| Delete (role) | `DELETE /doctors/1` | clinician | `403` |
| Duplicate email | `POST /doctors` with an existing email | admin | `409` |

## 3. Patients

| Case | Request | Role | Expected |
| ---- | ------- | ---- | -------- |
| List | `GET /patients` | any | `200` |
| Filter by doctor | `GET /patients?doctor_id=2` | any | `200` |
| Profile | `GET /patients/1/profile` | any | `200` + patient/doctor/illnesses |
| Create (happy) | `POST /patients` valid body | admin/receptionist | `201` |
| Create (role) | `POST /patients` | clinician | `403` |
| Create (bad doctor) | `POST /patients` `doctor_id: 9999` | admin | `400` |
| Create (future DOB) | `POST /patients` `date_of_birth: 3000-01-01` | admin | `400` |
| Update | `PUT /patients/1` | admin/clinician | `200` |
| Update (role) | `PUT /patients/1` | receptionist | `403` |
| Delete | `DELETE /patients/1` | admin | `204` (cascades illnesses) |
| Delete (role) | `DELETE /patients/1` | clinician/receptionist | `403` |
| Not found | `GET /patients/9999` | any | `404` |

## 4. Illnesses

| Case | Request | Role | Expected |
| ---- | ------- | ---- | -------- |
| List | `GET /illnesses` | admin/clinician | `200` |
| List (role) | `GET /illnesses` | receptionist | `403` |
| Filter | `GET /illnesses?severity=severe` | admin/clinician | `200` |
| Create (happy) | `POST /illnesses` valid body | admin/clinician | `201` |
| Create (validation) | `POST /illnesses` `{ "icd_code":"X" }` | admin/clinician | `400` |
| Create (bad patient) | `POST /illnesses` `patient_id: 9999` | admin/clinician | `400` |
| Update | `PUT /illnesses/1` | admin/clinician | `200` |
| Delete (happy) | `DELETE /illnesses/1` | admin | `204` |
| Delete (role) | `DELETE /illnesses/1` | clinician | `403` |
| Not found | `GET /illnesses/9999` | admin/clinician | `404` |

---

## Frontend checks

- [ ] Login with each role → redirected to `/dashboard`.
- [ ] Refreshing the page keeps the session (token restored from `localStorage`).
- [ ] Sidebar shows **Illnesses** only for admin & clinician.
- [ ] As receptionist, navigating to `/illnesses` redirects to `/dashboard`.
- [ ] Doctor create/edit/delete buttons appear only for admin.
- [ ] Patient delete appears only for admin; edit for admin & clinician.
- [ ] Search inputs debounce and update the table.
- [ ] Patient profile shows patient + doctor cards and illness history with
      severity badges (mild=green, moderate=amber, severe=red).
- [ ] Logout clears the token and returns to `/login`.
- [ ] An expired/invalid token triggers a global redirect to `/login` on the next request.
