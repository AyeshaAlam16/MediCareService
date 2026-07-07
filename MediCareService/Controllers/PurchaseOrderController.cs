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
    public class PurchaseOrderController(IPurchaseOrderService purchaseOrderService) : ControllerBase
    {
        // GET: api/PurchaseOrder
        [HttpGet]
        public async Task<ActionResult<IEnumerable<PurchaseOrderDto>>> GetPurchaseOrders()
        {
            var purchaseOrders = await purchaseOrderService.GetAllAsync();
            return Ok(purchaseOrders);
        }

        // GET: api/PurchaseOrder/5
        [HttpGet("{id}")]
        public async Task<ActionResult<PurchaseOrderDto>> GetPurchaseOrder(int id)
        {
            var purchaseOrder = await purchaseOrderService.GetByIdAsync(id);
            if (purchaseOrder == null)
            {
                return NotFound($"Purchase order with ID {id} not found.");
            }
            return Ok(purchaseOrder);
        }

        // POST: api/PurchaseOrder
        [HttpPost]
        public async Task<ActionResult<PurchaseOrderDto>> CreatePurchaseOrder(CreatePurchaseOrderDto data)
        {
            var userId = GetCurrentUserId();
            if (userId == null)
            {
                return Unauthorized("Unable to resolve User ID from the access token.");
            }

            var createdOrder = await purchaseOrderService.CreateAsync(data, userId.Value);
            return CreatedAtAction(nameof(GetPurchaseOrder), new { id = createdOrder.Id }, createdOrder);
        }

        // PUT: api/PurchaseOrder/5
        [HttpPut("{id}")]
        public async Task<ActionResult<PurchaseOrderDto>> UpdatePurchaseOrder(int id, CreatePurchaseOrderDto data)
        {
            var userId = GetCurrentUserId();
            if (userId == null)
            {
                return Unauthorized("Unable to resolve User ID from the access token.");
            }

            var updatedOrder = await purchaseOrderService.UpdateAsync(id, data, userId.Value);
            if (updatedOrder == null)
            {
                return NotFound($"Purchase order with ID {id} not found.");
            }
            return Ok(updatedOrder);
        }

        // DELETE: api/PurchaseOrder/5
        [HttpDelete("{id}")]
        public async Task<IActionResult> DeletePurchaseOrder(int id)
        {
            var result = await purchaseOrderService.DeleteAsync(id);
            if (!result)
            {
                return NotFound($"Purchase order with ID {id} not found.");
            }
            return Ok(new { message = "Purchase order successfully deleted." });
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
