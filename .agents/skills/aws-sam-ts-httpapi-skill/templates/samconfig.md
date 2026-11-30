# Example Deployment Configuration (`samconfig.toml`)

Copy the relevant profile into the project's `samconfig.toml`, then replace stack names, region, and parameter values with project-approved settings. These profiles are examples, not universal deployment defaults.

```toml
version = 0.1

[default.global.parameters]
stack_name = "app-backend-dev"
region = "ap-south-1"

[default.build.parameters]
cached = true
parallel = true

[default.deploy.parameters]
capabilities = "CAPABILITY_IAM"
confirm_changeset = true
resolve_s3 = true
s3_prefix = "app-backend-dev"
parameter_overrides = [
  "StageName=dev",
  "ThrottleBurstLimit=100",
  "ThrottleRateLimit=50"
]

[staging.global.parameters]
stack_name = "app-backend-staging"
region = "ap-south-1"

[staging.deploy.parameters]
capabilities = "CAPABILITY_IAM"
confirm_changeset = true
resolve_s3 = true
s3_prefix = "app-backend-staging"
parameter_overrides = [
  "StageName=staging",
  "ThrottleBurstLimit=200",
  "ThrottleRateLimit=100"
]

[prod.global.parameters]
stack_name = "app-backend-prod"
region = "ap-south-1"

[prod.deploy.parameters]
capabilities = "CAPABILITY_IAM"
confirm_changeset = true
resolve_s3 = true
s3_prefix = "app-backend-prod"
parameter_overrides = [
  "StageName=prod",
  "ThrottleBurstLimit=500",
  "ThrottleRateLimit=250"
]
```
