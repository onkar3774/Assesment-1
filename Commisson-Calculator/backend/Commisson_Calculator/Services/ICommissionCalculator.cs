using Commisson_Calculator.Models;

namespace Commisson_Calculator.Services
{
    public interface ICommissionCalculator
    {
        CommissionResponseDto Calculate(CommissionRequestDto request);
    }
}