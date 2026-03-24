using Microsoft.OpenApi;
using Swashbuckle.AspNetCore.SwaggerGen;

namespace MonitoringDashboard.Api.Infrastructure;

/// <summary>Applies the Bearer security scheme to the generated OpenAPI document so Swagger UI can authorize all endpoints.</summary>
internal sealed class SwaggerBearerDocumentFilter : IDocumentFilter
{
    public void Apply(OpenApiDocument swaggerDoc, DocumentFilterContext context)
    {
        var requirement = new OpenApiSecurityRequirement
        {
            [new OpenApiSecuritySchemeReference("Bearer", swaggerDoc, externalResource: null)] = []
        };
        swaggerDoc.Security ??= [];
        swaggerDoc.Security.Add(requirement);
    }
}
