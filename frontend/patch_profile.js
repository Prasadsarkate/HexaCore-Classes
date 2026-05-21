const fs = require('fs');
const path = require('path');

const filePath = "d:\\HexaCore Classes V2\\HexaCore Classes\\frontend\\src\\app\\profile\\page.tsx";
let content = fs.readFileSync(filePath, 'utf8');

// 1. Add Import at Top
if (!content.includes('import CertificateModal')) {
    content = content.replace('"use client";', '"use client";\nimport CertificateModal from "@/components/certificate/CertificateModal";');
    console.log("Added CertificateModal Import");
}

// 2. Add States inside Profile Component
if (!content.includes('isCertModalOpen')) {
    const searchStr = "const [isClaiming, setIsClaiming] = useState<string | null>(null);";
    const replaceStr = "const [isClaiming, setIsClaiming] = useState<string | null>(null);\n  const [isCertModalOpen, setIsCertModalOpen] = useState(false);\n  const [selectedCert, setSelectedCert] = useState<any>(null);";
    content = content.replace(searchStr, replaceStr);
    console.log("Added States");
}

// 3. Update View Button to open modal instead of window.open
if (content.includes('window.open(`/verify?cert=${cert.certificateNo}`, \'_blank\')')) {
    content = content.replace(
        'onClick={() => window.open(`/verify?cert=${cert.certificateNo}`, \'_blank\')}',
        'onClick={() => { setSelectedCert({ certificateNo: cert.certificateNo, fullName: profile?.full_name || \'\', courseName: subject?.name || \'\', score: cert.score, issuedAt: cert.issuedAt }); setIsCertModalOpen(true); }}'
    );
    console.log("Updated Button Click triggers");
}

// 4. Append CertificateModal component BEFORE </div>\n      </div>\n    </div>\n  );\n}
// Let's find the closing tags at the bottom.
const appendStr = `
      {/* Certificate Viewer Modal */}
      <CertificateModal 
        isOpen={isCertModalOpen} 
        onClose={() => setIsCertModalOpen(false)} 
        cert={selectedCert} 
      />
`;

// Insert it right before the last closing </div> that encapsulates the structure
// Let's replace the last </div> before final renders
const targetBottom = `</div>\n      </div>\n    </div>\n  );\n}`;
if (!content.includes('CertificateModal isOpen')) {
    content = content.replace(targetBottom, `${appendStr}</div>\n      </div>\n    </div>\n  );\n}`);
    console.log("Appended Modal at bottom");
}

fs.writeFileSync(filePath, content, 'utf8');
console.log("Profile patch operation complete!");
