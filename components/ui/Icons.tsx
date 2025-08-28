
import React from 'react';

export const HomeIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
    <path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
    <polyline points="9 22 9 12 15 12 15 22" />
  </svg>
);

export const CalendarIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
    <rect width="18" height="18" x="3" y="4" rx="2" ry="2" />
    <line x1="16" y1="2" x2="16" y2="6" />
    <line x1="8" y1="2" x2="8" y2="6" />
    <line x1="3" y1="10" x2="21" y2="10" />
  </svg>
);

export const UsersIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
    <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
    <circle cx="9" cy="7" r="4" />
    <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
    <path d="M16 3.13a4 4 0 0 1 0 7.75" />
  </svg>
);

export const PieChartIcon = (props: React.SVGProps<SVGSVGElement>) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
        <path d="M21.21 15.89A10 10 0 1 1 8 2.83" />
        <path d="M22 12A10 10 0 0 0 12 2v10z" />
    </svg>
);

export const MoreHorizontalIcon = (props: React.SVGProps<SVGSVGElement>) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
        <circle cx="12" cy="12" r="1" /><circle cx="19" cy="12" r="1" /><circle cx="5" cy="12" r="1" />
    </svg>
);

export const TicketIcon = (props: React.SVGProps<SVGSVGElement>) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z" />
        <polyline points="14 2 14 8 20 8" />
        <path d="M9 12h6" />
        <path d="M9 16h6" />
        <path d="m9 8 3-3 3 3" />
    </svg>
);

export const DollarSignIcon = (props: React.SVGProps<SVGSVGElement>) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
        <line x1="12" y1="1" x2="12" y2="23" />
        <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
    </svg>
);

export const SearchIcon = (props: React.SVGProps<SVGSVGElement>) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
        <circle cx="11" cy="11" r="8" />
        <line x1="21" y1="21" x2="16.65" y2="16.65" />
    </svg>
);

export const QrisIcon = (props: React.SVGProps<SVGSVGElement>) => (
    <svg width="100" height="30" viewBox="0 0 100 30" fill="none" xmlns="http://www.w3.org/2000/svg" {...props}>
        <path d="M0 5C0 2.23858 2.23858 0 5 0H95C97.7614 0 100 2.23858 100 5V25C100 27.7614 97.7614 30 95 30H5C2.23858 30 0 27.7614 0 25V5Z" fill="white"/>
        <path d="M12.7208 19.336H9.40081V10.696H12.7208V12.928H16.0008V10.696H19.3208V19.336H16.0008V17.104H12.7208V19.336ZM16.0008 15.24H12.7208V14.752H16.0008V15.24Z" fill="#003579"/>
        <path d="M20.913 19.336V10.696H24.313L26.793 16.024H26.913L29.373 10.696H32.773V19.336H30.013V13.84L28.173 18.264H25.533L23.693 13.84V19.336H20.913Z" fill="#003579"/>
        <path d="M34.3644 19.336V10.696H42.7244V12.544H37.3644V14.32H41.8044V16.168H37.3644V19.336H34.3644Z" fill="#003579"/>
        <path d="M44.4137 19.336V10.696H47.4137V19.336H44.4137Z" fill="#003579"/>
        <path d="M49.4935 19.336V10.696H52.4935V17.488L56.7335 10.696H60.2135L55.0535 16.888L60.4135 19.336H56.5735L52.4935 17.896V19.336H49.4935Z" fill="#003579"/>
        <path d="M68.8058 17.176C68.8058 18.136 68.3178 18.88 67.3338 19.408C66.3498 19.936 65.0538 20.2 63.4458 20.2H60.4858V10.696H63.8058C65.5258 10.696 66.7578 11.008 67.5018 11.632C68.2458 12.256 68.6178 13.12 68.6178 14.224C68.6178 15.016 68.3978 15.688 67.9578 16.24C67.5178 16.792 66.8298 17.104 65.8938 17.176H63.4858V14.944H65.6538C65.9418 14.944 66.1578 14.884 66.3018 14.764C66.4458 14.632 66.5178 14.452 66.5178 14.224C66.5178 13.792 66.3498 13.48 66.0138 13.288C65.6778 13.084 65.0938 12.982 64.2618 12.982H63.4858V12.544H64.2618C64.9018 12.544 65.4298 12.442 65.8458 12.238C66.2778 12.034 66.4938 11.722 66.4938 11.29C66.4938 10.858 66.3258 10.552 65.9898 10.372C65.6538 10.18 65.1018 10.084 64.3338 10.084H63.4858V14.536H63.2138L61.0138 10.084H60.4858V17.476H61.0138L63.2138 12.982H63.4858V17.176H65.8938C66.8298 17.104 67.5178 16.792 67.9578 16.24C68.3978 15.688 68.6178 15.016 68.6178 14.224C68.6178 13.12 68.2458 12.256 67.5018 11.632C66.7578 11.008 65.5258 10.696 63.8058 10.696H63.4858V17.584H63.8058C65.0538 17.584 65.9898 17.392 66.6138 17.008C67.2378 16.624 67.5498 15.988 67.5498 15.1C67.5498 14.392 67.3338 13.828 66.9018 13.408C66.4858 12.976 65.7738 12.76 64.7658 12.76H63.4858V14.944H65.6538C65.9418 14.944 66.1578 14.884 66.3018 14.764C66.4458 14.632 66.5178 14.452 66.5178 14.224C66.5178 13.792 66.3498 13.48 66.0138 13.288C65.6778 13.084 65.0938 12.982 64.2618 12.982H63.4858V17.176H65.8938C66.8298 17.104 67.5178 16.792 67.9578 16.24C68.3978 15.688 68.6178 15.016 68.6178 14.224C68.6178 13.12 68.2458 12.256 67.5018 11.632C66.7578 11.008 65.5258 10.696 63.8058 10.696H60.4858V20.2H63.4458C65.0538 20.2 66.3498 19.936 67.3338 19.408C68.3178 18.88 68.8058 18.136 68.8058 17.176Z" fill="#E50012"/>
        <path d="M75.8703 16.888C75.8703 18.184 75.3183 19.144 74.2143 19.768C73.1103 20.392 71.5983 20.704 69.6783 20.704H66.6783V10.696H69.6783C71.5983 10.696 73.1103 11.008 74.2143 11.632C75.3183 12.256 75.8703 13.216 75.8703 14.512C75.8703 15.424 75.5823 16.204 75.0063 16.852C74.4303 17.488 73.5783 17.896 72.4503 18.076V18.136C73.8663 18.316 74.9223 18.808 75.6183 19.612L76.2783 20.428V20.704H72.8783L72.4503 20.044C71.9103 19.348 71.3703 19.048 70.8303 19.156V20.704H68.3703V10.696H68.8503V18.916C69.3303 18.808 69.9423 18.52 70.6863 18.052C71.4303 17.584 71.8023 16.924 71.8023 16.072C71.8023 15.328 71.5863 14.74 71.1543 14.308C70.7223 13.864 70.0503 13.642 69.1383 13.642H68.3703V12.4H69.1383C70.0503 12.4 70.7223 12.178 71.1543 11.734C71.5863 11.278 71.8023 10.69 71.8023 9.97V9.304C71.8023 8.392 71.4303 7.72 70.6863 7.288C69.9423 6.844 69.3303 6.574 68.8503 6.466V8.02H68.3703V6.466C67.9503 6.574 67.4103 6.838 66.7503 7.252C66.0903 7.666 65.7603 8.242 65.7603 8.98H68.3703V9.97C68.3703 10.69 68.5863 11.278 69.0183 11.734C69.4503 12.178 70.1223 12.4 71.0343 12.4H71.8023V13.642H71.0343C70.1223 13.642 69.4503 13.864 69.0183 14.308C68.5863 14.74 68.3703 15.328 68.3703 16.072C68.3703 16.924 68.7423 17.584 69.4863 18.052C70.2303 18.52 71.2983 18.808 72.6903 18.916H73.1703L73.5303 18.46C74.0103 17.836 74.2503 17.02 74.2503 15.952C74.2503 14.488 73.8063 13.4 72.9183 12.688C72.0303 11.968 70.7343 11.608 69.0303 11.608H68.3703V10.696H69.0303C70.7343 10.696 72.0303 11.056 72.9183 11.776C73.8063 12.496 74.2503 13.528 74.2503 14.872C74.2503 15.892 73.9203 16.7 73.2603 17.296C72.6003 17.892 71.6703 18.232 70.4703 18.316H69.9903V19.156C70.4703 19.048 70.9503 18.856 71.4303 18.58C71.9103 18.304 72.3003 17.944 72.5903 17.5V17.068L75.8703 16.888Z" fill="#003579"/>
    </svg>
);

export const SpinnerIcon = (props: React.SVGProps<SVGSVGElement>) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="animate-spin" {...props}>
        <line x1="12" y1="2" x2="12" y2="6" />
        <line x1="12" y1="18" x2="12" y2="22" />
        <line x1="4.93" y1="4.93" x2="7.76" y2="7.76" />
        <line x1="16.24" y1="16.24" x2="19.07" y2="19.07" />
        <line x1="2" y1="12" x2="6" y2="12" />
        <line x1="18" y1="12" x2="22" y2="12" />
        <line x1="4.93" y1="19.07" x2="7.76" y2="16.24" />
        <line x1="16.24" y1="7.76" x2="19.07" y2="4.93" />
    </svg>
);

export const PackageIcon = (props: React.SVGProps<SVGSVGElement>) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
        <path d="M16.5 9.4l-9-5.19" />
        <path d="M21 16V8a2 2 0 00-1-1.73l-7-4a2 2 0 00-2 0l-7 4A2 2 0 003 8v8a2 2 0 001 1.73l7 4a2 2 0 002 0l7-4A2 2 0 0021 16z" />
        <path d="M3.27 6.96L12 12.01l8.73-5.05" />
        <path d="M12 22.08V12" />
    </svg>
);

export const LineChartIcon = (props: React.SVGProps<SVGSVGElement>) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
        <path d="M3 3v18h18" />
        <path d="m19 9-5 5-4-4-3 3" />
    </svg>
);

export const ExternalLinkIcon = (props: React.SVGProps<SVGSVGElement>) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
        <path d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
    </svg>
);

export const ZoomInIcon = (props: React.SVGProps<SVGSVGElement>) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
        <path d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0zM10 7v3m0 0v3m0-3h3m-3 0H7" />
    </svg>
);

export const ZoomOutIcon = (props: React.SVGProps<SVGSVGElement>) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
        <path d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0zM13 10H7" />
    </svg>
);

export const ArrowLeftIcon = (props: React.SVGProps<SVGSVGElement>) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
        <path d="m12 19-7-7 7-7" />
        <path d="M19 12H5" />
    </svg>
);
