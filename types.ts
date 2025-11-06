
export interface VirusTotalReport {
  last_analysis_stats: {
    harmless: number;
    malicious: number;
    suspicious: number;
    undetected: number;
    timeout: number;
  };
  reputation: number;
  whois: string;
}

export interface AbuseIpDbReport {
  abuseConfidenceScore: number;
  countryCode: string;
  isp: string;
  domain: string;
  totalReports: number;
  lastReportedAt: string;
}

export interface ShodanReport {
    city: string;
    country_name: string;
    org: string;
    os: string | null;
    ports: number[];
}

export interface AggregatedThreatData {
  ipAddress: string;
  virusTotal?: VirusTotalReport;
  abuseIpDb?: AbuseIpDbReport;
  shodan?: ShodanReport;
}

export interface TiceReport {
  ipAddress: string;
  reputation: "Malicious" | "Suspicious" | "Benign" | "Unknown";
  confidenceScore: number;
  threatCategories: string[];
  summary: string;
  recommendation: string;
  geolocation?: string;
  asn?: string;
}
