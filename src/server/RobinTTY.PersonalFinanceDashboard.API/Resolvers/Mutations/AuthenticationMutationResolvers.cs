using System.Diagnostics;
using RobinTTY.PersonalFinanceDashboard.Api.Models;
using RobinTTY.PersonalFinanceDashboard.Api.Resolvers.Errors;
using RobinTTY.PersonalFinanceDashboard.Core.Models;
using RobinTTY.PersonalFinanceDashboard.Infrastructure.Repositories;
using RobinTTY.PersonalFinanceDashboard.Infrastructure.Services.DataSynchronization.Interfaces;

namespace RobinTTY.PersonalFinanceDashboard.Api.Resolvers.Mutations;

/// <summary>
/// <see cref="AuthenticationRequest"/> related mutation resolvers.
/// </summary>
[MutationType]
public class AuthenticationMutationResolvers
{
    /// <summary>
    /// Create a new authentication request for an institution.
    /// </summary>
    /// <param name="repository">The injected repository to use for data retrieval.</param>
    /// <param name="institutionRepository">The injected repository to look up the institution with.</param>
    /// <param name="institutionId">The id of the institution which the authentication request should be created for.</param>
    /// <param name="redirectUri">The URI to redirect to after the authentication is completed.</param>
    /// <param name="cancellationToken">A token to signal cancellation.</param>
    public async Task<FieldResult<AuthenticationRequest, InvalidRedirectUriError, BankingInstitutionNotFoundError,
            InstitutionNotConnectableError, BankDataProviderError>>
        CreateAuthenticationRequest(AuthenticationRequestRepository repository,
            BankingInstitutionRepository institutionRepository, Guid institutionId, string redirectUri,
            CancellationToken cancellationToken)
    {
        if (!Uri.TryCreate(redirectUri, UriKind.Absolute, out var uri))
            return new InvalidRedirectUriError(redirectUri);

        var institution = await institutionRepository.FindBankingInstitution(institutionId, cancellationToken);
        if (institution is null)
            return new BankingInstitutionNotFoundError(institutionId);

        return await repository.AddAuthenticationRequest(institution, uri, cancellationToken) switch
        {
            CreateAuthenticationRequestResult.Created created => created.Request,
            CreateAuthenticationRequestResult.NotConnectable => new InstitutionNotConnectableError(institution),
            CreateAuthenticationRequestResult.ProviderFailed failed => new BankDataProviderError(failed.Error),

            var result => throw new UnreachableException($"Unhandled result {result}.")
        };
    }

    /// <summary>
    /// Delete an existing authentication request.
    /// </summary>
    /// <param name="repository">The injected repository to use for data retrieval.</param>
    /// <param name="authenticationId">The id of the authentication request to delete.</param>
    /// <param name="cancellationToken">A token to signal cancellation.</param>
    public async Task<FieldResult<DeleteResponse, AuthenticationRequestNotFoundError, BankDataProviderError>>
        DeleteAuthenticationRequest(AuthenticationRequestRepository repository, Guid authenticationId,
            CancellationToken cancellationToken)
    {
        return await repository.DeleteAuthenticationRequest(authenticationId, cancellationToken) switch
        {
            DeleteAuthenticationRequestResult.Deleted => new DeleteResponse { DeletedId = authenticationId },
            DeleteAuthenticationRequestResult.NotFound => new AuthenticationRequestNotFoundError(authenticationId),
            DeleteAuthenticationRequestResult.ProviderFailed failed => new BankDataProviderError(failed.Error),

            var result => throw new UnreachableException($"Unhandled result {result}.")
        };
    }

    /// <summary>
    /// Synchronizes authentication request data with third-party data providers.
    /// </summary>
    /// <param name="synchronizer">Runs the synchronization.</param>
    /// <param name="cancellationToken">A token to signal cancellation.</param>
    /// <returns>A boolean value indicating whether the synchronization was successful.</returns>
    public async Task<bool> SynchronizeAuthenticationRequestData(IDataSynchronizer synchronizer,
        CancellationToken cancellationToken)
    {
        var summary = await synchronizer.Synchronize(ThirdPartyDataType.AuthenticationRequests,
            forceThirdPartySync: true,
            cancellationToken);
        return summary.Succeeded;
    }
}
