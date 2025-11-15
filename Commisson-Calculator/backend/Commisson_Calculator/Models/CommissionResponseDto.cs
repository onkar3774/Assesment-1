namespace Commisson_Calculator.Models
{
    public class CommissionResponseDto
    {
        public CommissionBreakdownDto Avalpha { get; set; } = new();
        public CommissionBreakdownDto Competitor { get; set; } = new();
        public int LocalSalesCount { get; set; }
        public int ForeignSalesCount { get; set; }
        public decimal AverageSaleAmount { get; set; }
    }
}