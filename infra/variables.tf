variable "project_id" {
  description = "Your GCP Project ID"
}

variable "region" {
  default     = "us-central1"
  description = "GCP region"
}

variable "container_image" {
  description = "Image URI for Cloud Run"
}
