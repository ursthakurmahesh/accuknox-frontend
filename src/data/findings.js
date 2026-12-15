// A fixture shaped like a cloud-posture findings feed: one row per
// misconfiguration, with the fields a reviewer needs to triage it.
// In a real deployment this array is replaced by the API response.

const rows = [
  ['S3 bucket allows anonymous read', 'critical', 'AWS', 'S3', 'arn:aws:s3:::acme-releases', 'prod-aws', 'open', 'CSPM-S3-001', '2026-12-13T09:12:00Z', 'Turn on Block Public Access for the bucket, then remove the wildcard principal from the bucket policy.', 'Bucket policy grants s3:GetObject to Principal "*".'],
  ['Security group opens SSH to the internet', 'critical', 'AWS', 'EC2', 'sg-0f13c9a2 (bastion)', 'prod-aws', 'open', 'CSPM-EC2-014', '2026-12-13T10:04:00Z', 'Restrict ingress on port 22 to the office and VPN ranges, or replace it with SSM Session Manager.', 'Ingress rule 0.0.0.0/0 on tcp/22.'],
  ['Root account has no MFA', 'critical', 'AWS', 'IAM', 'arn:aws:iam::4021:root', 'prod-aws', 'in_review', 'CSPM-IAM-002', '2026-12-12T22:41:00Z', 'Enroll a hardware key on the root user and store the recovery codes offline.', 'Account summary reports MFA not enabled for root.'],
  ['Public Cloud Storage bucket lists objects', 'high', 'GCP', 'Cloud Storage', 'gs://acme-analytics-exports', 'analytics-gcp', 'open', 'CSPM-GCS-003', '2026-12-13T08:55:00Z', 'Remove allUsers from the bucket IAM policy and enable uniform bucket-level access.', 'IAM policy binds roles/storage.objectViewer to allUsers.'],
  ['Service account key older than 90 days', 'medium', 'GCP', 'IAM', 'sa-etl-runner@acme.iam', 'analytics-gcp', 'open', 'CSPM-IAM-031', '2026-12-11T14:20:00Z', 'Rotate the key and move the workload to Workload Identity Federation so no long-lived keys exist.', 'Two user-managed keys created 2026-08-02.'],
  ['GKE node pool has legacy metadata endpoints', 'high', 'GCP', 'GKE', 'pool-default-1', 'analytics-gcp', 'resolved', 'CSPM-GKE-007', '2026-12-09T11:31:00Z', 'Enable Workload Identity and set metadata concealment on the node pool.', 'Nodes reachable at 169.254.169.254 with full scopes.'],
  ['Storage account allows public blob access', 'critical', 'Azure', 'Storage', 'stacmeaudit001', 'corp-azure', 'open', 'CSPM-AZ-118', '2026-12-13T07:18:00Z', 'Set allowBlobPublicAccess to false and move containers behind a private endpoint.', 'Account property allowBlobPublicAccess is true.'],
  ['NSG allows RDP from any source', 'critical', 'Azure', 'Network', 'nsg-jump-prod', 'corp-azure', 'open', 'CSPM-AZ-042', '2026-12-13T07:22:00Z', 'Deny inbound 3389 from the internet and use Azure Bastion for administrative access.', 'Rule Allow-RDP-Any priority 100, source *.'],
  ['Key vault soft delete disabled', 'medium', 'Azure', 'Key Vault', 'kv-acme-prod', 'corp-azure', 'open', 'CSPM-AZ-063', '2026-12-10T16:02:00Z', 'Enable soft delete and purge protection before the next secret rotation.', 'enableSoftDelete is false on the vault.'],
  ['Unused IAM role with admin policy', 'high', 'AWS', 'IAM', 'role/legacy-deploy', 'prod-aws', 'in_review', 'CSPM-IAM-055', '2026-12-12T13:44:00Z', 'Detach AdministratorAccess, confirm nothing uses the role, then delete it.', 'Role unused for 118 days, attached policy AdministratorAccess.'],
  ['EBS volume unencrypted', 'medium', 'AWS', 'EBS', 'vol-08b2c1d4', 'prod-aws', 'open', 'CSPM-EC2-020', '2026-12-11T09:07:00Z', 'Snapshot, create an encrypted copy, and enable encryption by default in the region.', 'Volume encryption flag false.'],
  ['RDS instance publicly accessible', 'critical', 'AWS', 'RDS', 'acme-reports-db', 'prod-aws', 'open', 'CSPM-RDS-009', '2026-12-13T06:50:00Z', 'Set publiclyAccessible to false and reach the database through the VPC only.', 'Endpoint resolves to a public address.'],
  ['CloudTrail not enabled in all regions', 'high', 'AWS', 'CloudTrail', 'trail-main', 'prod-aws', 'open', 'CSPM-LOG-001', '2026-12-12T05:35:00Z', 'Convert the trail to an organization trail covering all regions with log-file validation.', 'Trail covers 12 of 30 regions.'],
  ['Container runs as root', 'medium', 'GCP', 'GKE', 'deployment/reporting-api', 'analytics-gcp', 'open', 'CSPM-K8S-012', '2026-12-11T18:26:00Z', 'Set runAsNonRoot and a numeric runAsUser in the pod security context.', 'Pod spec has no securityContext.runAsNonRoot.'],
  ['Overly permissive IAM binding on project', 'high', 'GCP', 'IAM', 'project/acme-analytics', 'analytics-gcp', 'in_review', 'CSPM-IAM-044', '2026-12-12T10:12:00Z', 'Replace roles/editor with the four specific roles the workload calls.', 'Group data-team@acme holds roles/editor.'],
  ['Load balancer without WAF', 'medium', 'Azure', 'Application Gateway', 'agw-public-web', 'corp-azure', 'open', 'CSPM-AZ-201', '2026-12-10T12:48:00Z', 'Attach a WAF policy in prevention mode to the listener.', 'WAF policy not associated with the HTTP listener.'],
  ['Diagnostic logs missing on SQL server', 'low', 'Azure', 'SQL', 'sql-acme-orders', 'corp-azure', 'open', 'CSPM-AZ-150', '2026-12-09T09:14:00Z', 'Send audit and error logs to the central Log Analytics workspace.', 'No diagnostic setting found.'],
  ['Access key not rotated in 180 days', 'high', 'AWS', 'IAM', 'AKIA4EXAMPLE7Q2', 'prod-aws', 'open', 'CSPM-IAM-061', '2026-12-08T15:03:00Z', 'Rotate the key, then remove it in favour of an assumed role.', 'Key created 2026-06-11, last used 4 days ago.'],
  ['Bucket versioning disabled', 'low', 'AWS', 'S3', 'arn:aws:s3:::acme-backups', 'prod-aws', 'resolved', 'CSPM-S3-006', '2026-12-07T11:55:00Z', 'Enable versioning and add a lifecycle rule to expire non-current versions after 30 days.', 'Versioning status Suspended.'],
  ['KMS key without rotation', 'low', 'AWS', 'KMS', 'alias/acme-data', 'prod-aws', 'open', 'CSPM-KMS-004', '2026-12-07T08:20:00Z', 'Enable automatic annual rotation, or document why rotation is manual.', 'KeyRotationEnabled false.'],
  ['Guest user with owner role', 'high', 'Azure', 'Entra ID', 'guest-consultant@partner.example', 'corp-azure', 'in_review', 'CSPM-AZ-310', '2026-12-12T17:09:00Z', 'Downgrade to Reader and set an access review with automatic removal.', 'Directory role Owner assigned to a guest account.'],
  ['Firewall rule allows any-any', 'critical', 'GCP', 'VPC Firewall', 'fw-allow-all-ingress', 'analytics-gcp', 'open', 'CSPM-GCP-018', '2026-12-13T06:12:00Z', 'Delete the rule and add per-service rules with named target tags.', 'Ingress rule 0.0.0.0/0 to all instances on all ports.'],
  ['Snapshot shared with another account', 'medium', 'AWS', 'EBS', 'snap-0a91f3', 'prod-aws', 'open', 'CSPM-EC2-031', '2026-12-10T07:41:00Z', 'Remove the share, or re-encrypt the snapshot with a key the other account cannot use.', 'createVolumePermission grants 8841EXAMPLE.'],
  ['No budget alert on the new account', 'low', 'GCP', 'Billing', 'billingAccount/01A2-3B4C', 'analytics-gcp', 'open', 'CSPM-COST-002', '2026-12-08T10:30:00Z', 'Create a budget with 50/80/100 percent alerts routed to the platform on-call channel.', 'No budget object found for the billing account.'],
]

export const findings = rows.map(
  ([title, severity, provider, service, resource, account, status, control, detectedAt, remediation, evidence], index) => ({
    id: `F-${String(index + 1).padStart(3, '0')}`,
    title,
    severity,
    provider,
    service,
    resource,
    account,
    status,
    control,
    detectedAt,
    remediation,
    evidence,
  }),
)

export const accounts = [...new Set(findings.map((f) => f.account))].sort()
export const providers = [...new Set(findings.map((f) => f.provider))].sort()
