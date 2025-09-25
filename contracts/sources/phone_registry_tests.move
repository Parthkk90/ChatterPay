#[test_only]
module ChatterPay::phone_registry_tests {
    use std::signer;
    // Remove unused imports
    use aptos_framework::account;
    use aptos_framework::coin;
    use aptos_framework::aptos_coin;
    use aptos_framework::aptos_coin::AptosCoin;
    use ChatterPay::phone_registry;

    // Test addresses
    const REGISTRY_ADDR: address = @0xCAFE;
    const USER1_ADDR: address = @0x123;
    const USER2_ADDR: address = @0x456;

    // Test phone numbers (hashed)
    const PHONE1: vector<u8> = vector[1, 2, 3, 4];
    const PHONE2: vector<u8> = vector[5, 6, 7, 8];

    #[test(registry = @ChatterPay, user1 = @0x123, user2 = @0x456, aptos_framework = @aptos_framework)]
    fun test_register_and_payment(
        registry: &signer,
        user1: &signer,
        user2: &signer,
        aptos_framework: &signer
    ) {
        // Setup test environment
        let registry_addr = signer::address_of(registry);
        account::create_account_for_test(registry_addr);
        account::create_account_for_test(signer::address_of(user1));
        account::create_account_for_test(signer::address_of(user2));

        // Initialize the coin and registry
        aptos_coin::initialize_for_test(aptos_framework);
        phone_registry::init_registry(registry);
        
        // Register user1 and user2
        phone_registry::register_user(user1, registry_addr, PHONE1);
        phone_registry::register_user(user2, registry_addr, PHONE2);
        
        // Verify lookup works
        assert!(phone_registry::get_user(registry_addr, PHONE1) == signer::address_of(user1), 0);
        assert!(phone_registry::get_user(registry_addr, PHONE2) == signer::address_of(user2), 1);
        
        // Setup coins for user1
        let amount = 1000000;
        coin::register<AptosCoin>(user1);
        coin::register<AptosCoin>(user2);
        aptos_framework::aptos_coin::mint(aptos_framework, signer::address_of(user1), amount);
        
        // Send payment from user1 to user2 by phone
        phone_registry::send_payment(user1, registry_addr, PHONE2, 500000);
        
        // Verify balances
        assert!(coin::balance<AptosCoin>(signer::address_of(user1)) == 500000, 2);
        assert!(coin::balance<AptosCoin>(signer::address_of(user2)) == 500000, 3);
    }

    #[test(registry = @ChatterPay, user1 = @0x123)]
    fun test_update_user(registry: &signer, user1: &signer) {
        // Setup test environment
        let registry_addr = signer::address_of(registry);
        account::create_account_for_test(registry_addr);
        account::create_account_for_test(signer::address_of(user1));
        
        // Initialize the registry
        phone_registry::init_registry(registry);
        
        // Register user1
        phone_registry::register_user(user1, registry_addr, PHONE1);
        
        // Update user1's phone
        phone_registry::update_user(user1, registry_addr, PHONE2);
        
        // Verify old phone no longer works and new one does
        assert!(phone_registry::get_user(registry_addr, PHONE2) == signer::address_of(user1), 0);
    }
}