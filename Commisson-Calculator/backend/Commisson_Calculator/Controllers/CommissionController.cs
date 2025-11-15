using Microsoft.AspNetCore.Mvc;
using Commisson_Calculator.Models;
using Commisson_Calculator.Services;

namespace Commisson_Calculator.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class CommissionController : ControllerBase
    {
        private readonly ICommissionCalculator _calculator;
        private readonly ILogger<CommissionController> _logger;

        public CommissionController(ICommissionCalculator calculator, ILogger<CommissionController> logger)
        {
            _calculator = calculator;
            _logger = logger;
        }

        [HttpPost("calculate")]
        public IActionResult Calculate([FromBody] CommissionRequestDto request)
        {
            if (request == null)
                return BadRequest(new { error = "Request body is required." });

            var v = ValidateRequest(request);
            if (v != null) return BadRequest(new { error = v });

            try
            {
                var result = _calculator.Calculate(request);
                return Ok(result);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error calculating commission");
                return StatusCode(StatusCodes.Status500InternalServerError, new { error = "Internal server error" });
            }
        }

        private string? ValidateRequest(CommissionRequestDto r)
        {
            if (r.LocalSalesCount < 0) return "localSalesCount must be >= 0.";
            if (r.ForeignSalesCount < 0) return "foreignSalesCount must be >= 0.";
            if (r.AverageSaleAmount < 0) return "averageSaleAmount must be >= 0.";

            const int maxCount = 1_000_000;
            const decimal maxAmount = 10_000_000m;
            if (r.LocalSalesCount > maxCount) return $"localSalesCount must be <= {maxCount}.";
            if (r.ForeignSalesCount > maxCount) return $"foreignSalesCount must be <= {maxCount}.";
            if (r.AverageSaleAmount > maxAmount) return $"averageSaleAmount must be <= {maxAmount}.";
            return null;
        }
    }
}
