
import { AggregatedThreatData, VirusTotalReport, AbuseIpDbReport, ShodanReport } from '../types';

// Mock data generation functions to simulate real API responses
const generateMockVirusTotalReport = (ip: string): VirusTotalReport => {
    const isMalicious = Math.random() > 0.5;
    const maliciousCount = isMalicious ? Math.floor(Math.random() * 15) + 1 : 0;
    const suspiciousCount = isMalicious ? Math.floor(Math.random() * 5) : (Math.random() > 0.8 ? 1 : 0);
    return {
        last_analysis_stats: {
            harmless: Math.floor(Math.random() * 80),
            malicious: maliciousCount,
            suspicious: suspiciousCount,
            undetected: Math.floor(Math.random() * 10),
            timeout: 0,
        },
        reputation: isMalicious ? -Math.floor(Math.random() * 100) : Math.floor(Math.random() * 100),
        whois: `WHOIS data for ${ip}`
    };
};

const generateMockAbuseIpDbReport = (ip: string): AbuseIpDbReport => {
    const hasReports = Math.random() > 0.3;
    return {
        abuseConfidenceScore: hasReports ? Math.floor(Math.random() * 101) : 0,
        countryCode: "US",
        isp: "Cloudflare, Inc.",
        domain: "example.com",
        totalReports: hasReports ? Math.floor(Math.random() * 1000) : 0,
        lastReportedAt: hasReports ? new Date(Date.now() - Math.random() * 1e10).toISOString() : "N/A"
    };
};

const generateMockShodanReport = (ip: string): ShodanReport => {
    return {
        city: "San Francisco",
        country_name: "United States",
        org: "Google LLC",
        os: Math.random() > 0.7 ? "Linux 3.x" : null,
        ports: [80, 443, 8080].filter(() => Math.random() > 0.5),
    };
};


export const getIpReputation = async (ip: string): Promise<AggregatedThreatData> => {
    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, 1500));

    // For demonstration, let's treat some IPs as special cases
    if (ip === '8.8.8.8' || ip === '1.1.1.1') {
        return {
            ipAddress: ip,
            virusTotal: { last_analysis_stats: { harmless: 90, malicious: 0, suspicious: 0, undetected: 5, timeout: 0 }, reputation: 100, whois: 'Google DNS' },
            abuseIpDb: { abuseConfidenceScore: 0, countryCode: 'US', isp: 'Google LLC', domain: 'dns.google', totalReports: 0, lastReportedAt: 'N/A' },
            shodan: { city: 'Mountain View', country_name: 'United States', org: 'Google LLC', os: null, ports: [53] },
        };
    }
    
    if (ip === '91.241.19.84') { // Example known malicious IP
        return {
            ipAddress: ip,
            virusTotal: { last_analysis_stats: { harmless: 5, malicious: 25, suspicious: 8, undetected: 55, timeout: 0 }, reputation: -80, whois: 'Known bad actor network' },
            abuseIpDb: { abuseConfidenceScore: 100, countryCode: 'RU', isp: 'DataLine LLC', domain: 'bad-domain.ru', totalReports: 1250, lastReportedAt: new Date().toISOString() },
            shodan: { city: 'Moscow', country_name: 'Russia', org: 'DataLine LLC', os: 'Linux', ports: [22, 443, 8000, 9001] },
        }
    }

    // Default to random generation for other IPs
    const aggregatedData: AggregatedThreatData = {
        ipAddress: ip,
        virusTotal: generateMockVirusTotalReport(ip),
        abuseIpDb: generateMockAbuseIpDbReport(ip),
        shodan: generateMockShodanReport(ip),
    };

    return aggregatedData;
};
