export interface CommissionRequest {
    localSalesCount: number;
    foreignSalesCount: number;
    averageSaleAmount: number;
  }
  
  export interface CommissionBreakdown {
    local: number;
    foreign: number;
    total: number;
  }
  
  export interface CommissionResponse {
    avalpha: CommissionBreakdown;
    competitor: CommissionBreakdown;
    localSalesCount: number;
    foreignSalesCount: number;
    averageSaleAmount: number;
  }
  