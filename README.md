# ConnectedHE Frontend

B2B Higher Education Admissions portal built with **Next.js 14 (App Router)** and **TypeScript**.

## Portals
- **Agent Portal (`/agent`)**: Student directory with profile picture, name, email, and application count; click any student (`/agent/students/[id]`) to view their full B2B profile, submit applications to active university programs, and inspect the complete chronological history of every submitted application.
- **All Agent Applications (`/agent/applications`)**: Filterable list of all submitted applications across every student.
- **University Portal (`/university`)**: Incoming student applications displaying the student's profile picture, name, email, program, **and the submitting agent's name, agency, and email**; click any row (`/university/applications/[id]`) to review the student + submitting agent card, update decision status with remarks, and inspect the full audit timeline.
- **University Programs (`/university/programs`)**: Create, edit, and activate/deactivate academic programs available to admission agents.
- **Admin Overview (`/admin`)**: Read-only platform metrics for `SUPER_ADMIN`.

## Run locally
```bash
npm install
# ensure .env.local contains NEXT_PUBLIC_API_URL=http://localhost:4000/api/v1
npm run dev
```

## Deploy (Separate Repository)
Push this directory to its own GitHub repository, import into **Vercel**, and set:
- `NEXT_PUBLIC_API_URL` = `https://<your-live-backend>/api/v1`
