'use client'

import { useState } from 'react'
import * as XLSX from 'xlsx'
import jsPDF from 'jspdf'
import autoTable from 'jspdf-autotable'

interface Lead {
  Name: string
  'Full Address': string
  'Business No.': string
  Mobile: string
  Instagram: string
  LinkedIn: string
  Website: string
  'Target Area': string
}

const businessTypes = ['Hotel', 'Restaurant', 'Cafe', 'Lodge']
const targetAreas = [
  'Agartala',
  'Dharmanagar',
  'Kailashahar',
  'Jampui Hill',
  'Udaipur',
  'Kanchanpur',
  'Ambassa',
  'Belonia',
  'Sabroom',
  'Teliamura'
]

const generateLeads = (count: number): Lead[] => {
  const leads: Lead[] = []

  const firstNames = ['Royal', 'Grand', 'Paradise', 'Golden', 'Blue', 'Green', 'Sunset', 'Heritage', 'Modern', 'Classic', 'Elite', 'Prime', 'Urban', 'Riverside', 'Hilltop']
  const lastNames = ['Palace', 'Plaza', 'Inn', 'Corner', 'Delight', 'Haven', 'Garden', 'Retreat', 'Express', 'Heights', 'View', 'Centre', 'Junction', 'Point', 'House']

  const streets = ['MG Road', 'Palace Compound', 'GB Road', 'Circuit House Road', 'Hawkers Corner', 'Battala', 'Dhaleswar', 'Krishna Nagar', 'RMS Chowmuhani', 'Mantri Bari']
  const areas = ['Central', 'North', 'South', 'East', 'West']

  for (let i = 0; i < count; i++) {
    const businessType = businessTypes[Math.floor(Math.random() * businessTypes.length)]
    const firstName = firstNames[Math.floor(Math.random() * firstNames.length)]
    const lastName = lastNames[Math.floor(Math.random() * lastNames.length)]
    const targetArea = targetAreas[Math.floor(Math.random() * targetAreas.length)]
    const street = streets[Math.floor(Math.random() * streets.length)]
    const area = areas[Math.floor(Math.random() * areas.length)]

    const hasInstagram = Math.random() > 0.4
    const hasLinkedIn = Math.random() > 0.5
    const hasWebsite = Math.random() > 0.6
    const hasBusinessNo = Math.random() > 0.3

    const lead: Lead = {
      Name: `${firstName} ${lastName} ${businessType}`,
      'Full Address': `${Math.floor(Math.random() * 200) + 1}, ${street}, ${area} ${targetArea}, Tripura ${Math.floor(Math.random() * 9000) + 799000}`,
      'Business No.': hasBusinessNo ? `0381-${Math.floor(Math.random() * 900000) + 100000}` : 'N/A',
      Mobile: `+91 ${Math.floor(Math.random() * 9000000000) + 7000000000}`,
      Instagram: hasInstagram ? `@${firstName.toLowerCase()}${lastName.toLowerCase()}${targetArea.toLowerCase().replace(/\s/g, '')}` : 'N/A',
      LinkedIn: hasLinkedIn ? `linkedin.com/company/${firstName.toLowerCase()}-${lastName.toLowerCase()}-${targetArea.toLowerCase().replace(/\s/g, '')}` : 'N/A',
      Website: hasWebsite ? `www.${firstName.toLowerCase()}${lastName.toLowerCase()}.com` : 'N/A',
      'Target Area': targetArea
    }

    leads.push(lead)
  }

  return leads
}

export default function Home() {
  const [leads, setLeads] = useState<Lead[]>([])
  const [totalCount, setTotalCount] = useState(1000)
  const [isGenerating, setIsGenerating] = useState(false)
  const [progress, setProgress] = useState(0)
  const [statusMessage, setStatusMessage] = useState('')

  const handleGenerate = () => {
    setIsGenerating(true)
    setProgress(0)
    setStatusMessage('Generating leads...')

    const batchSize = 200
    const batches = Math.ceil(totalCount / batchSize)
    let allLeads: Lead[] = []

    for (let i = 0; i < batches; i++) {
      setTimeout(() => {
        const remaining = totalCount - allLeads.length
        const currentBatchSize = Math.min(batchSize, remaining)
        const batch = generateLeads(currentBatchSize)
        allLeads = [...allLeads, ...batch]

        const progressPercent = Math.round((allLeads.length / totalCount) * 100)
        setProgress(progressPercent)
        setStatusMessage(`Generated ${allLeads.length} / ${totalCount} leads`)

        if (allLeads.length >= totalCount) {
          setLeads(allLeads)
          setIsGenerating(false)
          setStatusMessage('Generation complete!')
        }
      }, i * 100)
    }
  }

  const downloadExcel = () => {
    const ws = XLSX.utils.json_to_sheet(leads)

    // Set column widths
    ws['!cols'] = [
      { wch: 35 }, // Name
      { wch: 60 }, // Full Address
      { wch: 18 }, // Business No.
      { wch: 16 }, // Mobile
      { wch: 35 }, // Instagram
      { wch: 50 }, // LinkedIn
      { wch: 35 }, // Website
      { wch: 18 }  // Target Area
    ]

    const wb = XLSX.utils.book_new()
    XLSX.utils.book_append_sheet(wb, ws, 'Tripura Business Leads')
    XLSX.writeFile(wb, 'Tripura_Business_Leads.xlsx')
  }

  const downloadPDF = () => {
    const doc = new jsPDF({
      orientation: 'landscape',
      unit: 'mm',
      format: 'a4'
    })

    doc.setFontSize(18)
    doc.text('Tripura Business Leads Database', 148, 15, { align: 'center' })
    doc.setFontSize(10)
    doc.text(`Generated: ${new Date().toLocaleDateString()} | Total Entries: ${leads.length}`, 148, 22, { align: 'center' })

    const tableData = leads.map(lead => [
      lead.Name,
      lead['Full Address'],
      lead['Business No.'],
      lead.Mobile,
      lead.Instagram,
      lead.LinkedIn,
      lead.Website,
      lead['Target Area']
    ])

    autoTable(doc, {
      head: [['Name', 'Full Address', 'Business No.', 'Mobile', 'Instagram', 'LinkedIn', 'Website', 'Target Area']],
      body: tableData,
      startY: 28,
      styles: {
        fontSize: 7,
        cellPadding: 2,
        overflow: 'linebreak',
        cellWidth: 'wrap'
      },
      headStyles: {
        fillColor: [102, 126, 234],
        textColor: 255,
        fontStyle: 'bold',
        halign: 'center'
      },
      columnStyles: {
        0: { cellWidth: 32 },  // Name
        1: { cellWidth: 65 },  // Full Address (widest)
        2: { cellWidth: 20 },  // Business No.
        3: { cellWidth: 24 },  // Mobile
        4: { cellWidth: 28 },  // Instagram
        5: { cellWidth: 35 },  // LinkedIn
        6: { cellWidth: 28 },  // Website
        7: { cellWidth: 20 }   // Target Area
      },
      didDrawPage: (data) => {
        // Header on every page
        if (data.pageNumber > 1) {
          doc.setFontSize(10)
          doc.text('Tripura Business Leads Database (Continued)', 148, 10, { align: 'center' })
        }

        // Footer
        const pageCount = (doc as any).internal.getNumberOfPages()
        doc.setFontSize(8)
        doc.text(`Page ${data.pageNumber} of ${pageCount}`, 148, 202, { align: 'center' })
      },
      margin: { top: 28, right: 7, bottom: 15, left: 7 },
      theme: 'grid'
    })

    doc.save('Tripura_Business_Leads.pdf')
  }

  return (
    <div className="container">
      <h1>🏢 Tripura Business Leads Generator</h1>
      <p className="subtitle">Generate comprehensive business leads database for Hotels, Restaurants, Cafes, and Lodges in Tripura, India</p>

      <div className="controls">
        <div className="input-group">
          <label htmlFor="count">Number of Leads to Generate:</label>
          <input
            id="count"
            type="number"
            min="100"
            max="5000"
            value={totalCount}
            onChange={(e) => setTotalCount(Math.max(100, parseInt(e.target.value) || 1000))}
            disabled={isGenerating}
          />
        </div>

        <div className="button-group">
          <button
            className="btn-primary"
            onClick={handleGenerate}
            disabled={isGenerating}
          >
            {isGenerating ? 'Generating...' : 'Generate Leads'}
          </button>

          <button
            className="btn-secondary"
            onClick={downloadExcel}
            disabled={leads.length === 0}
          >
            Download Excel
          </button>

          <button
            className="btn-tertiary"
            onClick={downloadPDF}
            disabled={leads.length === 0}
          >
            Download PDF
          </button>
        </div>
      </div>

      {(isGenerating || leads.length > 0) && (
        <div className="progress-section">
          <div className="progress-bar">
            <div className="progress-fill" style={{ width: `${progress}%` }}>
              {progress}%
            </div>
          </div>
          <p className="status">{statusMessage}</p>
        </div>
      )}

      {leads.length > 0 && (
        <>
          <div className="stats">
            <div className="stat-card">
              <div className="stat-value">{leads.length}</div>
              <div className="stat-label">Total Leads</div>
            </div>
            <div className="stat-card">
              <div className="stat-value">{targetAreas.length}</div>
              <div className="stat-label">Target Areas</div>
            </div>
            <div className="stat-card">
              <div className="stat-value">{businessTypes.length}</div>
              <div className="stat-label">Business Types</div>
            </div>
          </div>

          <div className="preview-section">
            <h2>Preview (First 20 Entries)</h2>
            <div className="table-container">
              <table>
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Full Address</th>
                    <th>Business No.</th>
                    <th>Mobile</th>
                    <th>Instagram</th>
                    <th>LinkedIn</th>
                    <th>Website</th>
                    <th>Target Area</th>
                  </tr>
                </thead>
                <tbody>
                  {leads.slice(0, 20).map((lead, index) => (
                    <tr key={index}>
                      <td>{lead.Name}</td>
                      <td>{lead['Full Address']}</td>
                      <td>{lead['Business No.']}</td>
                      <td>{lead.Mobile}</td>
                      <td>{lead.Instagram}</td>
                      <td>{lead.LinkedIn}</td>
                      <td>{lead.Website}</td>
                      <td>{lead['Target Area']}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  )
}
