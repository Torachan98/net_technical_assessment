using System.Reflection;
using MediatR;
using MonitoringDashboard.Api.Business;
using MonitoringDashboard.Api.Repositories;
using MonitoringDashboard.Api.Services;

namespace MonitoringDashboard.Api.Infrastructure;

public static class DependencyInjection
{
    public static IServiceCollection AddApplicationServices(this IServiceCollection services)
    {
        services.AddMediatR(cfg => cfg.RegisterServicesFromAssembly(Assembly.GetExecutingAssembly()));

        services.AddScoped<IUnitOfWork, EfUnitOfWork>();
        services.AddScoped<IUserRepository, UserRepository>();
        services.AddScoped<IDashboardRepository, DashboardRepository>();
        services.AddScoped<IWidgetRepository, WidgetRepository>();
        services.AddScoped<IDataSourceRepository, DataSourceRepository>();

        services.AddScoped<IDatabaseMigrationService, DatabaseMigrationService>();

        services.AddScoped<IAuthService, AuthService>();
        services.AddScoped<IDashboardService, DashboardService>();
        services.AddScoped<IWidgetService, WidgetService>();
        services.AddScoped<IDataSourceService, DataSourceService>();

        services.AddScoped<IJwtTokenService, JwtTokenService>();
        services.AddScoped<IDataSourceFetchService, DataSourceFetchService>();
        services.AddHttpClient(nameof(DataSourceFetchService), client =>
        {
            client.Timeout = TimeSpan.FromSeconds(30);
            client.DefaultRequestHeaders.UserAgent.ParseAdd("MonitoringDashboard/1.0");
        });
        services.AddHostedService<DataSourceCollectorHostedService>();

        return services;
    }
}
