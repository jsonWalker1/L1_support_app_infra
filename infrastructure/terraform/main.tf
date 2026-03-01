
terraform {
	required_providers {
		google= {
			source = "hashicorp/google"
			version = "~> 5.0"
		}
	}
}


provider "google" {
	project = "testdev-487013"
	region = "europe-west1"
}

resource "google_compute_instance" "web" {
	name		= "web-vm"
	machine_type	= "e2-micro"
	zone		= "europe-west1-b"
	
	boot_disk{
		initialize_params {
			image= "debian-cloud/debian-12"
		}
	}
	
	network_interface {
	network = "default"
	access_config {}
	}
	tags = ["web"]
}

resource "google_compute_firewall" "default" {
	name = "allow-web-ssh"
	network = "default"
	
	allow{
	protocol = "tcp"
	ports = ["22", "80", "443"]
	}
	
	target_tags = ["web"]
	direction = "INGRESS"
	source_ranges = ["0.0.0.0/0"]
}

output "vm_external_ip" {
  value = google_compute_instance.web.network_interface[0].access_config[0].nat_ip
}

output "vm_internal_ip" {
  value = google_compute_instance.web.network_interface[0].network_ip
}

output "ssh_command" {
  value = "ssh tom@${google_compute_instance.web.network_interface[0].access_config[0].nat_ip}"
}

output "vm_tags" {
  value = google_compute_instance.web.tags
}
