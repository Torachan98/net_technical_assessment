using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace MonitoringDashboard.Api.Data.Migrations
{
    /// <inheritdoc />
    public partial class AddDataSourceSnapshotsHeadersSignalR : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<string>(
                name: "Description",
                table: "DataSources",
                type: "nvarchar(512)",
                maxLength: 512,
                nullable: true);

            migrationBuilder.AddColumn<bool>(
                name: "IsEnabled",
                table: "DataSources",
                type: "bit",
                nullable: false,
                defaultValue: true);

            migrationBuilder.AddColumn<string>(
                name: "LastErrorMessage",
                table: "DataSources",
                type: "nvarchar(max)",
                nullable: true);

            migrationBuilder.AddColumn<DateTimeOffset>(
                name: "LastFetchedAt",
                table: "DataSources",
                type: "datetimeoffset",
                nullable: true);

            migrationBuilder.AddColumn<DateTimeOffset>(
                name: "LastSuccessAt",
                table: "DataSources",
                type: "datetimeoffset",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "MappingRulesJson",
                table: "DataSources",
                type: "nvarchar(max)",
                nullable: false,
                defaultValue: "");

            migrationBuilder.CreateTable(
                name: "DataSourceHeaders",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    DataSourceId = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    Name = table.Column<string>(type: "nvarchar(256)", maxLength: 256, nullable: false),
                    Value = table.Column<string>(type: "nvarchar(max)", maxLength: 4096, nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_DataSourceHeaders", x => x.Id);
                    table.ForeignKey(
                        name: "FK_DataSourceHeaders_DataSources_DataSourceId",
                        column: x => x.DataSourceId,
                        principalTable: "DataSources",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "DataSourceSnapshots",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    DataSourceId = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    CollectedAt = table.Column<DateTimeOffset>(type: "datetimeoffset", nullable: false),
                    Success = table.Column<bool>(type: "bit", nullable: false),
                    HttpStatusCode = table.Column<int>(type: "int", nullable: true),
                    ErrorMessage = table.Column<string>(type: "nvarchar(4000)", maxLength: 4000, nullable: true),
                    RawPayloadJson = table.Column<string>(type: "nvarchar(max)", nullable: true),
                    MappedLabel = table.Column<string>(type: "nvarchar(max)", nullable: true),
                    MappedValue = table.Column<string>(type: "nvarchar(max)", nullable: true),
                    MappedTimestamp = table.Column<DateTimeOffset>(type: "datetimeoffset", nullable: true),
                    DurationMs = table.Column<int>(type: "int", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_DataSourceSnapshots", x => x.Id);
                    table.ForeignKey(
                        name: "FK_DataSourceSnapshots_DataSources_DataSourceId",
                        column: x => x.DataSourceId,
                        principalTable: "DataSources",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateIndex(
                name: "IX_DataSourceHeaders_DataSourceId",
                table: "DataSourceHeaders",
                column: "DataSourceId");

            migrationBuilder.CreateIndex(
                name: "IX_DataSourceSnapshots_DataSourceId_CollectedAt",
                table: "DataSourceSnapshots",
                columns: new[] { "DataSourceId", "CollectedAt" });
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "DataSourceHeaders");

            migrationBuilder.DropTable(
                name: "DataSourceSnapshots");

            migrationBuilder.DropColumn(
                name: "Description",
                table: "DataSources");

            migrationBuilder.DropColumn(
                name: "IsEnabled",
                table: "DataSources");

            migrationBuilder.DropColumn(
                name: "LastErrorMessage",
                table: "DataSources");

            migrationBuilder.DropColumn(
                name: "LastFetchedAt",
                table: "DataSources");

            migrationBuilder.DropColumn(
                name: "LastSuccessAt",
                table: "DataSources");

            migrationBuilder.DropColumn(
                name: "MappingRulesJson",
                table: "DataSources");
        }
    }
}
