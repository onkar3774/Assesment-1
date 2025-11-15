using Microsoft.AspNetCore.Mvc;
using System;

namespace AvalphaTechnologies.CommissionCalculator.Controllers
{
    [ApiController]
    [Route("api/commission")]
    public class CommissionController : ControllerBase
    {
        private const decimal AvalphaLocalRate = 0.20m;
        private const decimal AvalphaForeignRate = 0.35m;
        private const decimal CompetitorLocalRate = 0.02m;
        private const decimal CompetitorForeignRate = 0.0755m;

        // sensible upper bounds (you can adjust)
        private const int MaxSalesCount = 1_000_000;
        private const decimal MaxAverageAmount = 10_000_000m;

        [ProducesResponseType(typeof(CommissionCalculationResponseDto), 200)]
        [ProducesResponseType(typeof(ProblemDetails), 400)]
        [HttpPost("calculate")]
        public IActionResult Calculate([FromBody] CommissionCalculationRequestDto req)
        {
            if (req == null)
                return BadRequest(new ProblemDetails { Title = "Missing request body" });

            // basic validation
            if (req.LocalSalesCount < 0 || req.ForeignSalesCount < 0 || req.AverageSaleAmount < 0)
                return BadRequest(new ProblemDetails { Title = "Counts and amounts must be >= 0" });

            if (req.LocalSalesCount > MaxSalesCount || req.ForeignSalesCount > MaxSalesCount)
                return BadRequest(new ProblemDetails { Title = $"Sales counts must be <= {MaxSalesCount}" });

            if (req.AverageSaleAmount > MaxAverageAmount)
                return BadRequest(new ProblemDetails { Title = $"AverageSaleAmount must be <= {MaxAverageAmount}" });

            // calculations use decimal for money
            // round average sale amount to 2 decimals first (business decision)
            decimal avg = Math.Round(req.AverageSaleAmount, 2, MidpointRounding.AwayFromZero);

            decimal avalphaLocal = Math.Round(AvalphaLocalRate * req.LocalSalesCount * avg, 2, MidpointRounding.AwayFromZero);
            decimal avalphaForeign = Math.Round(AvalphaForeignRate * req.ForeignSalesCount * avg, 2, MidpointRounding.AwayFromZero);
            decimal avalphaTotal = Math.Round(avalphaLocal + avalphaForeign, 2, MidpointRounding.AwayFromZero);

            decimal compLocal = Math.Round(CompetitorLocalRate * req.LocalSalesCount * avg, 2, MidpointRounding.AwayFromZero);
            decimal compForeign = Math.Round(CompetitorForeignRate * req.ForeignSalesCount * avg, 2, MidpointRounding.AwayFromZero);
            decimal compTotal = Math.Round(compLocal + compForeign, 2, MidpointRounding.AwayFromZero);

            var response = new CommissionCalculationResponseDto
            {
                Avalpha = new CommissionBreakdownDto
                {
                    Local = avalphaLocal,
                    Foreign = avalphaForeign,
                    Total = avalphaTotal
                },
                Competitor = new CommissionBreakdownDto
                {
                    Local = compLocal,
                    Foreign = compForeign,
                    Total = compTotal
                },
                LocalSalesCount = req.LocalSalesCount,
                ForeignSalesCount = req.ForeignSalesCount,
                AverageSaleAmount = avg
            };

            return Ok(response);
        }
    }

    // Request DTO
    public class CommissionCalculationRequestDto
    {
        public int LocalSalesCount { get; set; }
        public int ForeignSalesCount { get; set; }
        public decimal AverageSaleAmount { get; set; }
    }

    // Response DTOs
    public class CommissionCalculationResponseDto
    {
        public CommissionBreakdownDto Avalpha { get; set; } = new CommissionBreakdownDto();
        public CommissionBreakdownDto Competitor { get; set; } = new CommissionBreakdownDto();

        public int LocalSalesCount { get; set; }
        public int ForeignSalesCount { get; set; }
        public decimal AverageSaleAmount { get; set; }
    }

    public class CommissionBreakdownDto
    {
        public decimal Local { get; set; }
        public decimal Foreign { get; set; }
        public decimal Total { get; set; }
    }
}
