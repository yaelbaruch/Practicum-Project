
using System.Collections.Generic;
namespace project.Models
{
    public class ExecProcedureRequest
    {
        public string ProcedureName { get; set; } = string.Empty;
        public Dictionary<string, object>? Parameters { get; set; }
    }
}
