<?php

// Sanitized reference pattern; not production or client source code.
final class ModelRouter
{
    public function route(GenerationRequest $request, Entitlement $entitlement): RouteDecision
    {
        $eligible = $this->registry
            ->supporting($request->capability)
            ->allowedFor($entitlement)
            ->permittedIn($entitlement->dataRegion())
            ->currentlyAvailable();

        return $this->policy->rank($eligible, [
            'quality_tier' => $request->qualityTier,
            'response_mode' => $request->responseMode,
            'workspace_policy' => $entitlement->policyVersion(),
        ])->firstOrFail();
    }
}

