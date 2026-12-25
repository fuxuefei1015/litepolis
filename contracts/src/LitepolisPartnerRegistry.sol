// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

/// @title LitepolisPartnerRegistry — On-Chain LitVM Ecosystem Check-In & .ltc Identity Binding
/// @notice Zero-custody registry allowing Litecoin & LitVM users to bind their L1 .ltc/.lite handle
///         to their L2 EVM address and record verifiable daily ecosystem check-ins on LitVM (Chain ID 4441).
contract LitepolisPartnerRegistry {
    struct MemberProfile {
        string ltcHandle;       // e.g. "888.ltc" or L1 ltc1... address fingerprint
        uint64 firstSeenAt;
        uint64 lastCheckInAt;
        uint32 totalCheckIns;
        uint32 partnerPoints;
    }

    mapping(address => MemberProfile) public members;
    uint256 public totalMembers;
    uint256 public totalCheckInsGlobal;

    event HandleBound(address indexed account, string ltcHandle, uint64 timestamp);
    event EcosystemCheckIn(address indexed account, string ltcHandle, uint32 streakCount, uint32 pointsEarned);

    /// @notice Record an on-chain LitVM check-in and optionally bind/update a .ltc / .lite handle.
    function checkIn(string calldata ltcHandle) external returns (uint32 newTotal, uint32 newPoints) {
        require(bytes(ltcHandle).length <= 68, "HANDLE_TOO_LONG");
        MemberProfile storage m = members[msg.sender];
        uint64 nowTs = uint64(block.timestamp);

        if (m.firstSeenAt == 0) {
            m.firstSeenAt = nowTs;
            totalMembers += 1;
        }
        if (bytes(ltcHandle).length > 0) {
            m.ltcHandle = ltcHandle;
            emit HandleBound(msg.sender, ltcHandle, nowTs);
        }

        // Award base 100 pts per check-in (200 pts if a .ltc / .lite handle is bound)
        uint32 pts = bytes(m.ltcHandle).length > 0 ? 200 : 100;
        m.lastCheckInAt = nowTs;
        m.totalCheckIns += 1;
        m.partnerPoints += pts;
        totalCheckInsGlobal += 1;

        emit EcosystemCheckIn(msg.sender, m.ltcHandle, m.totalCheckIns, pts);
        return (m.totalCheckIns, m.partnerPoints);
    }

    function getMember(address account)
        external
        view
        returns (
            string memory ltcHandle,
            uint64 firstSeenAt,
            uint64 lastCheckInAt,
            uint32 totalCheckIns,
            uint32 partnerPoints
        )
    {
        MemberProfile storage m = members[account];
        return (m.ltcHandle, m.firstSeenAt, m.lastCheckInAt, m.totalCheckIns, m.partnerPoints);
    }
}
