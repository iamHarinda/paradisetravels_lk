// Official licences & registrations, transcribed from the original certificates supplied by the owner (December 2026).
// Facts here are exactly what the certificates show — never add an expiry date, status or claim the document does
// not state (CLAUDE.md hard rule 1).
//
// Images: put the ORIGINAL, unedited certificate scans in src/assets/images/certificates/ using the `image` filename
// below (.jpg, .jpeg, .png or .webp). Astro only re-encodes them for delivery; the source file is never modified.

export interface LicenceDetail {
  label: string;
  value: string;
}

export interface Licence {
  id: string;
  title: string;
  authority: string;
  numberLabel: string;
  number: string;
  /** Basename (no extension) of the original scan in src/assets/images/certificates/. */
  image: string;
  alt: string;
  details: LicenceDetail[];
  /** Optional note under the details. The validity date printed on a certificate always stays in `details`. */
  note?: string;
}

export const LICENCES: Licence[] = [
  {
    id: 'sltda-travel-agent',
    title: 'Certificate of Registration as a Travel Agent',
    authority: 'Sri Lanka Tourism Development Authority (SLTDA)',
    numberLabel: 'Registration No.',
    number: 'TS/TA/1375',
    image: 'sltda-travel-agent-registration-ts-ta-1375',
    alt: 'Original Sri Lanka Tourism Development Authority certificate of registration as a travel agent, registration number TS/TA/1375, issued to Paradise Travels (Pvt) Ltd, dated 5 October 2011.',
    details: [
      { label: 'Registered company', value: 'PARADISE TRAVELS (PVT) LTD' },
      { label: 'Registered address', value: 'No. 8-2/1, Old Kottawa Road, Mirihana, Nugegoda' },
      { label: 'Original registration date', value: '4 October 2011' },
      { label: 'Certificate date', value: '5 October 2011' },
    ],
    note: 'Details as shown on the certificate. The certificate does not state an expiry date.',
  },
  {
    id: 'caasl-air-transport-licence',
    title: 'Air Transport Licence — Group A',
    authority: 'Civil Aviation Authority of Sri Lanka',
    numberLabel: 'Licence No.',
    number: 'A-833',
    image: 'caasl-air-transport-licence-a-833',
    alt: 'Original Civil Aviation Authority of Sri Lanka Air Transport Licence, Group A, licence number A-833, reference AT/10/01/03/603, issued to Paradise Travels (Pvt) Ltd for passenger transport, valid until 27 January 2026.',
    details: [
      { label: 'Reference No.', value: 'AT/10/01/03/603' },
      { label: 'Service category', value: 'Passenger Transport' },
      { label: 'Licensed company', value: 'PARADISE TRAVELS (PVT) LTD' },
      { label: 'Registered address', value: 'No. 8-2/1, Old Kottawa Road, Nugegoda' },
      { label: 'Original issue date', value: '29 November 2010' },
      { label: 'Validity shown on certificate', value: 'Until 27 January 2026' },
      { label: 'Issued at', value: 'Katunayake' },
    ],
  },
];
