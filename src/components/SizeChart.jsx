// SizeChart: a "Size chart" link that opens the measurements in a modal.
// Uses the native <dialog> element, which traps focus, closes on Escape
// and returns focus to the link by itself.

import { useRef } from 'react'
import { sizes } from '../data/products'

export default function SizeChart() {
  const dialogRef = useRef(null)
  const close = () => dialogRef.current?.close()

  return (
    <>
      <button type="button" className="link-btn" onClick={() => dialogRef.current?.showModal()}>
        Size chart
      </button>

      <dialog
        ref={dialogRef}
        className="size-dialog"
        aria-labelledby="size-title"
        // A click on the backdrop lands on the <dialog> itself: close it
        onClick={(e) => e.target === dialogRef.current && close()}
      >
        <div className="size-dialog-inner">
          <div className="size-dialog-head">
            <h2 id="size-title">Size chart</h2>
            <button type="button" className="icon-btn" onClick={close} aria-label="Close size chart">
              <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
                <path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
              </svg>
            </button>
          </div>
          <div className="size-table-wrap">
            <table className="size-table">
              <caption className="sr-only">Garment measurements in inches</caption>
              <thead>
                <tr>
                  <th scope="col">Size</th>
                  <th scope="col">Chest</th>
                  <th scope="col">Waist</th>
                  <th scope="col">Hip</th>
                  <th scope="col">Shirt length</th>
                </tr>
              </thead>
              <tbody>
                {sizes.map((s) => (
                  <tr key={s.size}>
                    <th scope="row">{s.size}</th>
                    <td>{s.chest}"</td>
                    <td>{s.waist}"</td>
                    <td>{s.hip}"</td>
                    <td>{s.length}"</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="muted small">
            Measurements are of the garment laid flat, in inches. Chest, waist and hip are half the full round. Between two sizes? Pick the larger one.
          </p>
        </div>
      </dialog>
    </>
  )
}
