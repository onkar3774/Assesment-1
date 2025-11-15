using Xunit;
using Commisson_Calculator.Models;
using Commisson_Calculator.Services;

namespace Commisson_Calculator.Tests
{
    public class CommissionCalculatorTests
    {
        private readonly CommissionCalculator _calc = new CommissionCalculator();

        [Fact]
        public void Calculate_GivenExample_ReturnsExpectedTotals()
        {
            var req = new CommissionRequestDto
            {
                LocalSalesCount = 10,
                ForeignSalesCount = 10,
                AverageSaleAmount = 100m
            };

            var res = _calc.Calculate(req);

            Assert.Equal(200m, res.Avalpha.Local);
            Assert.Equal(350m, res.Avalpha.Foreign);
            Assert.Equal(550m, res.Avalpha.Total);

            Assert.Equal(20m, res.Competitor.Local);
            Assert.Equal(75.5m, res.Competitor.Foreign);
            Assert.Equal(95.5m, res.Competitor.Total);
        }

        [Fact]
        public void Calculate_ZeroValues_ReturnsZeros()
        {
            var req = new CommissionRequestDto { LocalSalesCount = 0, ForeignSalesCount = 0, AverageSaleAmount = 0m };
            var res = _calc.Calculate(req);
            Assert.Equal(0m, res.Avalpha.Total);
            Assert.Equal(0m, res.Competitor.Total);
        }

        [Fact]
        public void Calculate_RoundsToTwoDecimals()
        {
            var req = new CommissionRequestDto { LocalSalesCount = 3, ForeignSalesCount = 2, AverageSaleAmount = 123.4567m };
            var res = _calc.Calculate(req);

            // expected local = 0.20 * 3 * round(123.4567,2) => round(123.46*0.6) = round(74.076) => 74.08
            Assert.Equal(74.08m, res.Avalpha.Local);
        }
    }
}
