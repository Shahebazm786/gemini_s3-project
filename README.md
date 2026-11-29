# Computer Networking Maps & Flowcharts — AWS S3 + Terraform

An interactive static web atlas of **Computer Networking Flowcharts, Architecture Maps, and Reference Diagrams** hosted on Amazon S3 via Terraform.

## Included Interactive Maps & Diagrams

1. **OSI 7-Layer & TCP/IP Model + Encapsulation Flow** — Interactive layer explorer with PDUs, headers, devices, and protocols.
2. **DNS Resolution Flowchart (Recursive & Iterative)** — Step-by-step packet path across Stub Resolver, Recursive DNS, Root (`.`), TLD, and Authoritative servers, plus DNS record types.
3. **IPv4 & IPv6 Addressing, Subnetting & CIDR Map** — Address classes, RFC 1918 private blocks, reserved ranges, IPv6 structure, and an interactive **CIDR Subnet Calculator**.
4. **Network Topologies Map** — Visual SVG diagrams & trade-off matrix for **Leaf-Spine (Clos)**, **Full/Partial Mesh**, **Star (Hub-and-Spoke)**, **Ring**, **Bus**, and **Hybrid Enterprise** topologies.
5. **TCP 3-Way Handshake, TLS 1.3 & HTTP/HTTPS Flow** — Sequence diagram from `SYN` / `SYN-ACK` / `ACK` through TLS 1.3 key exchange to HTTP response and `FIN` teardown.
6. **LAN/WAN Packet Journey: ARP, DHCP (DORA), NAT/PAT & Firewall/VPN** — End-to-end packet flow from host boot to internet gateway traversal.
7. **Common Ports & Protocols Reference** — Searchable protocol, port, transport, and security cheat sheet.

## Project Structure

```text
network-maps-s3-terraform/
├── versions.tf
├── variables.tf
├── main.tf
├── outputs.tf
├── terraform.tfvars.example
├── .gitignore
├── README.md
└── website/
    ├── index.html
    ├── style.css
    └── app.js
```

## Prerequisites

- AWS account & configured credentials (`aws configure` or environment variables)
- Terraform `>= 1.5.0`

## Deploy to AWS S3

```bash
# 1. Copy example variables
cp terraform.tfvars.example terraform.tfvars

# 2. Initialize providers
terraform init

# 3. Format and validate Terraform files
terraform fmt -recursive
terraform validate

# 4. Preview deployment plan
terraform plan

# 5. Provision S3 bucket and upload website files
terraform apply
```

Open the printed `website_endpoint` URL in your browser.

## Clean Up

```bash
terraform destroy
```
