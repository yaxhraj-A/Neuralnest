export class IoTManager {
    constructor() {
        this.devices = [];
        this.connected = false;
    }
    
    async scanForDevices() {
        console.log("Scanning for IoT devices...");
        
        // In a real app, this would use Web Bluetooth or similar APIs
        // For demo purposes, we'll simulate devices
        
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        this.devices = [
            { id: 'light1', name: 'Smart Light 1', type: 'light', status: 'off' },
            { id: 'thermo1', name: 'Thermostat', type: 'thermostat', status: '22°C' },
            { id: 'sensor1', name: 'Motion Sensor', type: 'sensor', status: 'inactive' }
        ];
        
        return this.devices;
    }
    
    async connectToDevice(deviceId) {
        const device = this.devices.find(d => d.id === deviceId);
        if (!device) throw new Error('Device not found');
        
        console.log(`Connecting to ${device.name}...`);
        await new Promise(resolve => setTimeout(resolve, 500));
        
        this.connected = true;
        return device;
    }
    
    async controlDevice(deviceId, command) {
        const device = this.devices.find(d => d.id === deviceId);
        if (!device) throw new Error('Device not found');
        
        console.log(`Sending command to ${device.name}: ${command}`);
        await new Promise(resolve => setTimeout(resolve, 300));
        
        // Update device status based on command
        if (device.type === 'light') {
            device.status = command === 'on' ? 'on' : 'off';
        } else if (device.type === 'thermostat' && !isNaN(command)) {
            device.status = `${command}°C`;
        }
        
        return device;
    }
    
    getDeviceStatus(deviceId) {
        const device = this.devices.find(d => d.id === deviceId);
        if (!device) throw new Error('Device not found');
        
        return device.status;
    }
}