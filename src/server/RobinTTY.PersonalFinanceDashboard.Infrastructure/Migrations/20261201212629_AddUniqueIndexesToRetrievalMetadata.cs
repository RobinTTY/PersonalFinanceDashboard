using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace RobinTTY.PersonalFinanceDashboard.Infrastructure.Migrations
{
    /// <inheritdoc />
    public partial class AddUniqueIndexesToRetrievalMetadata : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            // Records of deleted accounts, and duplicates the unique indexes would reject (keeping the latest)
            migrationBuilder.Sql("""
                DELETE FROM "ThirdPartyDataRetrievalMetadata"
                WHERE "SynchronizationEntityId" IS NOT NULL
                  AND "SynchronizationEntityId" NOT IN (SELECT "Id" FROM "BankAccounts");
                """);
            migrationBuilder.Sql("""
                DELETE FROM "ThirdPartyDataRetrievalMetadata"
                WHERE rowid IN (
                    SELECT rowid FROM (
                        SELECT rowid, ROW_NUMBER() OVER (
                            PARTITION BY "DataSource", "DataType", "SynchronizationEntityId"
                            ORDER BY "LastRetrievalTime" DESC, rowid DESC) AS "Rank"
                        FROM "ThirdPartyDataRetrievalMetadata")
                    WHERE "Rank" > 1);
                """);
            // The enums were stored as their numbers, SQLite keeps the names when the table is rebuilt
            migrationBuilder.Sql("""
                UPDATE "ThirdPartyDataRetrievalMetadata"
                SET "DataSource" = CASE "DataSource" WHEN 0 THEN 'Manual' WHEN 1 THEN 'GoCardless' END,
                    "DataType" = CASE "DataType"
                        WHEN 0 THEN 'Undefined'
                        WHEN 1 THEN 'BankingInstitutions'
                        WHEN 2 THEN 'AuthenticationRequests'
                        WHEN 3 THEN 'BankAccounts'
                        WHEN 4 THEN 'Transactions'
                    END;
                """);

            migrationBuilder.AlterColumn<string>(
                name: "DataType",
                table: "ThirdPartyDataRetrievalMetadata",
                type: "TEXT",
                nullable: false,
                oldClrType: typeof(int),
                oldType: "INTEGER");

            migrationBuilder.AlterColumn<string>(
                name: "DataSource",
                table: "ThirdPartyDataRetrievalMetadata",
                type: "TEXT",
                nullable: false,
                oldClrType: typeof(int),
                oldType: "INTEGER");

            migrationBuilder.UpdateData(
                table: "ThirdPartyDataRetrievalMetadata",
                keyColumn: "Id",
                keyValue: new Guid("0b53ec13-5a8c-4910-bfff-1ba06c3f3859"),
                columns: new[] { "DataSource", "DataType" },
                values: new object[] { "GoCardless", "AuthenticationRequests" });

            migrationBuilder.UpdateData(
                table: "ThirdPartyDataRetrievalMetadata",
                keyColumn: "Id",
                keyValue: new Guid("f948e52f-ad17-44b8-9cdf-e0b952f139b3"),
                columns: new[] { "DataSource", "DataType" },
                values: new object[] { "GoCardless", "BankingInstitutions" });

            migrationBuilder.CreateIndex(
                name: "IX_ThirdPartyDataRetrievalMetadata_DataSource_DataType",
                table: "ThirdPartyDataRetrievalMetadata",
                columns: new[] { "DataSource", "DataType" },
                unique: true,
                filter: "\"SynchronizationEntityId\" IS NULL");

            migrationBuilder.CreateIndex(
                name: "IX_ThirdPartyDataRetrievalMetadata_DataSource_DataType_SynchronizationEntityId",
                table: "ThirdPartyDataRetrievalMetadata",
                columns: new[] { "DataSource", "DataType", "SynchronizationEntityId" },
                unique: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.Sql("""
                UPDATE "ThirdPartyDataRetrievalMetadata"
                SET "DataSource" = CASE "DataSource" WHEN 'Manual' THEN 0 WHEN 'GoCardless' THEN 1 END,
                    "DataType" = CASE "DataType"
                        WHEN 'Undefined' THEN 0
                        WHEN 'BankingInstitutions' THEN 1
                        WHEN 'AuthenticationRequests' THEN 2
                        WHEN 'BankAccounts' THEN 3
                        WHEN 'Transactions' THEN 4
                    END;
                """);

            migrationBuilder.DropIndex(
                name: "IX_ThirdPartyDataRetrievalMetadata_DataSource_DataType",
                table: "ThirdPartyDataRetrievalMetadata");

            migrationBuilder.DropIndex(
                name: "IX_ThirdPartyDataRetrievalMetadata_DataSource_DataType_SynchronizationEntityId",
                table: "ThirdPartyDataRetrievalMetadata");

            migrationBuilder.AlterColumn<int>(
                name: "DataType",
                table: "ThirdPartyDataRetrievalMetadata",
                type: "INTEGER",
                nullable: false,
                oldClrType: typeof(string),
                oldType: "TEXT");

            migrationBuilder.AlterColumn<int>(
                name: "DataSource",
                table: "ThirdPartyDataRetrievalMetadata",
                type: "INTEGER",
                nullable: false,
                oldClrType: typeof(string),
                oldType: "TEXT");

            migrationBuilder.UpdateData(
                table: "ThirdPartyDataRetrievalMetadata",
                keyColumn: "Id",
                keyValue: new Guid("0b53ec13-5a8c-4910-bfff-1ba06c3f3859"),
                columns: new[] { "DataSource", "DataType" },
                values: new object[] { 1, 2 });

            migrationBuilder.UpdateData(
                table: "ThirdPartyDataRetrievalMetadata",
                keyColumn: "Id",
                keyValue: new Guid("f948e52f-ad17-44b8-9cdf-e0b952f139b3"),
                columns: new[] { "DataSource", "DataType" },
                values: new object[] { 1, 1 });
        }
    }
}
