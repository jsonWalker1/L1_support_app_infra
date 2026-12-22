# L1_support_app_infra

Infrastructure as code for a small ticketing app: one VM on Google Cloud, configured with Ansible.

**Stack:** Terraform, Ansible, Debian 12, Nginx, Node.js, PostgreSQL · **Status:** learning project

## What it is

The main part is in `infrastructure/`. Terraform creates the server and firewall. Ansible installs and configures everything on it. The ticketing app is there to have something real to deploy.

## Why I built it

To practise the full path from an empty cloud project to a configured server, without clicking in a console.

## How it works

```text
Terraform ──> GCP VM (e2-micro, Debian 12) + firewall (80, SSH from chosen addresses)
                 │
Ansible ─────────┤
                 ├─ Nginx        static frontend, /api/ proxied to Node.js
                 ├─ Node.js      runs as a systemd service
                 └─ PostgreSQL   database, user, schema, seed data
```

| Folder | Content |
|---|---|
| `infrastructure/terraform` | Network, VM, firewall rules, outputs |
| `infrastructure/ansible` | One playbook per task, `site.yml` runs them all |
| `SQL` | Schema with indexes, trigger and views, plus seed data |
| `backend`, `frontend` | Express API and web interface |

## Run it

You need a Google Cloud project, Terraform and Ansible.

**1. Create the server.** This creates cloud resources that can cost money.

```bash
cd infrastructure/terraform
cp terraform.example.tfvars terraform.tfvars   # add your project and IP address
terraform init
terraform plan
terraform apply
```

**2. Configure it.**

```bash
cd infrastructure/ansible
cp inventory.example.ini inventory.ini   # add your server
ansible-galaxy collection install ansible.posix community.postgresql
export L1_DB_PASSWORD="$(openssl rand -hex 24)"   # keep it, you need it for the next run too
ansible-playbook -i inventory.ini site.yml
```

**Only the app, on your computer.** You need Node.js and a PostgreSQL database with `SQL/schema.sql` applied.

```bash
cd backend
npm ci
DATABASE_URL=postgres://user:password@localhost:5432/l1_support npm start
```

Then open <http://localhost:3000>.

## Status and limits

The API and the web interface work together, tested with PostgreSQL 15. The playbooks pass a syntax check. After the last rewrite I have not run Terraform and Ansible on a real server yet.

- There is no login, so anyone who can open the page can change tickets.
- There is no HTTPS.
- The calendar is only a placeholder.
- There are no automated tests, backups or monitoring.

## What I learned

- Splitting work between Terraform (create) and Ansible (configure)
- Running an app as a systemd service behind a reverse proxy
- Keeping passwords out of the repository
- Making playbooks safe to run again

**What I would do next:** HTTPS, a login, Ansible roles, and an automated test of the playbooks.
