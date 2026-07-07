using System;
using System.Collections.Generic;
using System.Security.Claims;
using System.Threading.Tasks;
using MediCareService.Models;
using MediCareService.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace MediCareService.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize]
    public class SalesOrderController(ISalesOrderService salesOrderService) : ControllerBase
    {
        // GET: api/SalesOrder
        [HttpGet]
        public async Task<ActionResult<IEnumerable<SalesOrderDto>>> GetSalesOrders()
        {
            var salesOrders = await salesOrderService.GetAllAsync();
            return Ok(salesOrders);
        }

        // GET: api/SalesOrder/5
        [HttpGet("{id}")]
        public async Task<ActionResult<SalesOrderDto>> GetSalesOrder(int id)
        {
            var salesOrder = await salesOrderService.GetByIdAsync(id);
            if (salesOrder == null)
            {
                return NotFound($"Sales order with ID {id} not found.");
            }
            return Ok(salesOrder);
        }

        // POST: api/SalesOrder
        [HttpPost]
        public async Task<ActionResult<SalesOrderDto>> CreateSalesOrder(CreateSalesOrderDto data)
        {
            var userId = GetCurrentUserId();
            var createdOrder = await salesOrderService.CreateAsync(data, userId);
            return CreatedAtAction(nameof(GetSalesOrder), new { id = createdOrder.Id }, createdOrder);
        }

        // PUT: api/SalesOrder/5
        [HttpPut("{id}")]
        public async Task<ActionResult<SalesOrderDto>> UpdateSalesOrder(int id, CreateSalesOrderDto data)
        {
            var userId = GetCurrentUserId();
            var updatedOrder = await salesOrderService.UpdateAsync(id, data, userId);
            if (updatedOrder == null)
            {
                return NotFound($"Sales order with ID {id} not found.");
            }
            return Ok(updatedOrder);
        }

        // DELETE: api/SalesOrder/5
        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteSalesOrder(int id)
        {
            var result = await salesOrderService.DeleteAsync(id);
            if (!result)
            {
                return NotFound($"Sales order with ID {id} not found.");
            }
            return Ok(new { message = "Sales order successfully deleted." });
        }

        private Guid? GetCurrentUserId()
        {
            var userIdStr = User.FindFirst(ClaimTypes.NameIdentifier)?.Value 
                            ?? User.FindFirst("nameid")?.Value;
            
            if (Guid.TryParse(userIdStr, out var parsedGuid))
            {
                return parsedGuid;
            }
            return null;
        }
    }
}
