# Smart contracts

Contracts will be built after backend authentication and case/evidence registration are in place. The existing prototype contract is not copied because its standard ERC-721 transfer functions can bypass its custom approval flow.

The first contract will be an `EvidenceRegistry`: it will record hashes and enforce request -> approval -> acceptance custody changes. It will not hold evidence files or private metadata.
