variable "project_id" {
  description = "Google Cloud project ID"
  type        = string
}

variable "region" {
  description = "Google Cloud region"
  type        = string
  default     = "europe-west1"
}

variable "zone" {
  description = "Google Cloud zone"
  type        = string
  default     = "europe-west1-b"
}

variable "ssh_source_ranges" {
  description = "Addresses that can use SSH, for example [\"203.0.113.10/32\"]"
  type        = list(string)

  validation {
    condition     = !contains(var.ssh_source_ranges, "0.0.0.0/0")
    error_message = "Do not open SSH to the whole internet."
  }
}
