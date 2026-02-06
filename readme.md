1. open three terminals
2. to run front end -> go to frontend directory then run -> npm run dev.
3. then run hardhat -> in another terminal go to evoting directory and run -> npx hardhat node
4. open another terminal and then
        a) run -> npx hardhat console --network localhost
        b)Then run exactly this in terminal:

                const PollFactory = await ethers.getContractFactory("PollFactory");
                const factory = await PollFactory.deploy(
                ethers.parseEther("0.1")
                );
                await factory.waitForDeployment();
                await factory.getAddress();


            You’ll get something like:

                '0x5FbDB2315678afecb367f032d93F642f64180aa3'

            go to apps/coordinator/.env and update pollfactory address to above address and exit 
// now frontend would be running in one terminal and hardhat in one terminal

5. open third terminan and run backend-> go to apps/coordinator run -> npx tsc
6. then run -> node dist/main.js

