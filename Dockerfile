FROM mcr.microsoft.com/dotnet/sdk:8.0 AS build
WORKDIR /src

# Copy project file first for layer caching
COPY Backend/Backend.csproj Backend/
RUN dotnet restore Backend/Backend.csproj

# Copy everything and publish
COPY . .
WORKDIR /src/Backend
RUN dotnet publish -c Release -o /app/publish --no-restore

# ── Runtime stage ──
FROM mcr.microsoft.com/dotnet/aspnet:8.0 AS runtime
WORKDIR /app

ENV ASPNETCORE_ENVIRONMENT=Production
ENV PORT=80
ENV ASPNETCORE_URLS=http://0.0.0.0:80
EXPOSE 80

# Create non-root user and writable data directory (for SQLite)
RUN addgroup --system appgroup && \
    adduser --system --ingroup appgroup appuser && \
    mkdir -p /app/data && chown -R appuser:appgroup /app/data

COPY --from=build --chown=appuser:appgroup /app/publish .

USER appuser

ENTRYPOINT ["dotnet", "Backend.dll"]
