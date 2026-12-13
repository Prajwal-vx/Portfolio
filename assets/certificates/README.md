# Adding a certificate

Certificates in this folder are public and can be opened by anyone visiting the portfolio.

1. Upload a PDF or image (`.pdf`, `.png`, `.jpg`, `.jpeg`, or `.webp`) to this folder in the `Portfolio` GitHub repository.
2. Edit `certificates.json` and add an entry with the certificate title, issuer, year, and repository-relative file path:

   ```json
   [
     {
       "title": "Certificate title",
       "issuer": "Issuing organization",
       "year": "2026",
       "file": "assets/certificates/certificate-file.pdf"
     }
   ]
   ```

3. Commit both changes. The certificate appears after GitHub Pages finishes publishing.

Do not upload certificates containing private information you do not want public. Remove or hide certificate IDs and personal details before publishing.
