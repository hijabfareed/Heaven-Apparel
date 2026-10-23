// components/product/SizeGuideModal.jsx
// PURPOSE: a measurement table in a React-Bootstrap <Modal>.
// DATA FLOW: table headers and rows come from data/site.js (sizeGuide).
import Modal from 'react-bootstrap/Modal'
import { sizeGuide } from '../../data/site'

export default function SizeGuideModal({ show, onHide }) {
  return (
    <Modal show={show} onHide={onHide} centered size="lg">
      <Modal.Header closeButton className="border-0 px-8 pt-6">
        <Modal.Title as="h2" className="font-serif text-3xl">
          Size Guide
        </Modal.Title>
      </Modal.Header>
      <Modal.Body className="px-8 pb-8">
        <p className="mb-5 text-sm text-charcoal-muted">All measurements are in inches. Between sizes? Choose the larger one.</p>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-charcoal">
                {sizeGuide.headers.map((h) => (
                  <th key={h} className="py-3 pr-4 text-[11px] font-medium uppercase tracking-[0.18em]">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {/* Each row is an array like ['S', '34', '29', ...]; the first cell is the size */}
              {sizeGuide.rows.map((row) => (
                <tr key={row[0]} className="border-b border-[#e6dfd2]">
                  {row.map((cell, i) => (
                    <td key={i} className={`py-3 pr-4 ${i === 0 ? 'font-medium' : 'text-charcoal-muted'}`}>
                      {cell}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Modal.Body>
    </Modal>
  )
}
