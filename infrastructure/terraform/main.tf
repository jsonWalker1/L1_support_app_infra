terraform {
  required_version = ">= 1.3"

  required_providers {
    google = {
      source  = "hashicorp/google"
      version = "~> 5.0"
    }
  }
}

provider "google" {
  project = var.project_id
  region  = var.region
  zone    = var.zone
}

# Own network, because the "default" one opens SSH to the whole internet.
resource "google_compute_network" "main" {
  name                    = "l1-support"
  auto_create_subnetworks = true
}

resource "google_compute_instance" "web" {
  name         = "web-vm"
  machine_type = "e2-micro"
  tags         = ["web"]

  boot_disk {
    initialize_params {
      image = "debian-cloud/debian-12"
    }
  }

  network_interface {
    network = google_compute_network.main.id
    access_config {}
  }
}

resource "google_compute_firewall" "http" {
  name          = "l1-support-allow-http"
  network       = google_compute_network.main.id
  target_tags   = ["web"]
  source_ranges = ["0.0.0.0/0"]

  allow {
    protocol = "tcp"
    ports    = ["80"]
  }
}

resource "google_compute_firewall" "ssh" {
  name          = "l1-support-allow-ssh"
  network       = google_compute_network.main.id
  target_tags   = ["web"]
  source_ranges = var.ssh_source_ranges

  allow {
    protocol = "tcp"
    ports    = ["22"]
  }
}
