using Microsoft.AspNetCore.Mvc;
using Microsoft.Data.SqlClient;
using System.Data;
using System.Text.Json;

namespace NetProject.Controllers
{
    [ApiController]
    [Route("api/exec")]
    public class ExecController : ControllerBase
    {
        private readonly IConfiguration _configuration;

        public ExecController(IConfiguration configuration)
        {
            _configuration = configuration;
        }

        [HttpPost]
        public async Task<IActionResult> Exec([FromBody] ExecProcedureRequest request)
        {
            if (request == null || string.IsNullOrEmpty(request.ProcedureName))
                return BadRequest("Procedure name is missing.");

            var connectionString = _configuration.GetConnectionString("DefaultConnection");
            var result = new List<Dictionary<string, object>>();

            try
            {
                using var connection = new SqlConnection(connectionString);
                using var command = new SqlCommand(request.ProcedureName, connection)
                {
                    CommandType = CommandType.StoredProcedure
                };

                if (request.Parameters != null)
                {
                    foreach (var param in request.Parameters)
                    {
                        object value = DBNull.Value;

                        if (param.Value is JsonElement jsonElement)
                        {
                            if (param.Key.Contains("Image", StringComparison.OrdinalIgnoreCase) &&
                                jsonElement.ValueKind == JsonValueKind.String)
                            {
                                string base64 = jsonElement.GetString() ?? "";
                                value = string.IsNullOrEmpty(base64) ? DBNull.Value : Convert.FromBase64String(base64);
                            }
                            else
                            {
                                value = jsonElement.ValueKind switch
                                {
                                    JsonValueKind.String => jsonElement.GetString(),
                                    JsonValueKind.Number => jsonElement.TryGetInt32(out int intVal) ? (object)intVal : jsonElement.GetDecimal(),
                                    JsonValueKind.True => true,
                                    JsonValueKind.False => false,
                                    _ => jsonElement.GetRawText()
                                };
                            }
                        }
                        else
                        {
                            value = param.Value ?? DBNull.Value;
                        }

                        string paramName = param.Key.StartsWith("@") ? param.Key : "@" + param.Key;
                        command.Parameters.Add(new SqlParameter(paramName, value));
                    }
                }

                await connection.OpenAsync();

                using var reader = await command.ExecuteReaderAsync();
                while (await reader.ReadAsync())
                {
                    var row = new Dictionary<string, object>();
                    for (int i = 0; i < reader.FieldCount; i++)
                    {
                        var colName = reader.GetName(i);
                        var colVal = reader.GetValue(i);
                        row[colName] = colVal == DBNull.Value ? null : colVal;
                    }
                    result.Add(row);
                }

                return Ok(result);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { error = ex.Message });
            }
        }
    }

    public class ExecProcedureRequest
    {
        public string ProcedureName { get; set; } = string.Empty;
        public Dictionary<string, object>? Parameters { get; set; }
    }
}
