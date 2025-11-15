using System;
using Commisson_Calculator.Models;

namespace Commisson_Calculator.Services
{
    public class CommissionCalculator : ICommissionCalculator
    {
        private const decimal AvalphaLocalRate = 0.20m;
        private const decimal AvalphaForeignRate = 0.35m;
        private const decimal CompetitorLocalRate = 0.02m;
        private const decimal CompetitorForeignRate = 0.0755m;

        public CommissionResponseDto Calculate(CommissionRequestDto request)
        {
            if (request == null) throw new ArgumentNullException(nameof(request));
            decimal avg = decimal.Round(request.AverageSaleAmount, 2, MidpointRounding.AwayFromZero);
            int localCount = request.LocalSalesCount;
            int foreignCount = request.ForeignSalesCount;

            decimal avalphaLocal = decimal.Round(AvalphaLocalRate * localCount * avg, 2, MidpointRounding.AwayFromZero);
            decimal avalphaForeign = decimal.Round(AvalphaForeignRate * foreignCount * avg, 2, MidpointRounding.AwayFromZero);
            decimal avalphaTotal = decimal.Round(avalphaLocal + avalphaForeign, 2, MidpointRounding.AwayFromZero);

            decimal competitorLocal = decimal.Round(CompetitorLocalRate * localCount * avg, 2, MidpointRounding.AwayFromZero);
            decimal competitorForeign = decimal.Round(CompetitorForeignRate * foreignCount * avg, 2, MidpointRounding.AwayFromZero);
            decimal competitorTotal = decimal.Round(competitorLocal + competitorForeign, 2, MidpointRounding.AwayFromZero);

            return new CommissionResponseDto
            {
                LocalSalesCount = localCount,
                ForeignSalesCount = foreignCount,
                AverageSaleAmount = avg,
                Avalpha = new CommissionBreakdownDto
                {
                    Local = avalphaLocal,
                    Foreign = avalphaForeign,
                    Total = avalphaTotal
                },
                Competitor = new CommissionBreakdownDto
                {
                    Local = competitorLocal,
                    Foreign = competitorForeign,
                    Total = competitorTotal
                }
            };
        }
    }
}
