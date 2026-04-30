export class RulesEngine {
    constructor() {
        this.rules = [
            {
                name: "No overlapping shapes",
                apply: (design) => this.preventOverlaps(design)
            },
            {
                name: "Doors must be adjacent to walls",
                apply: (design) => this.fixDoorPlacement(design)
            },
            {
                name: "Minimum walkway width",
                apply: (design) => this.ensureWalkways(design)
            }
        ];
    }
    
    async optimize(design) {
        console.log("Applying rule-based optimization...");
        
        let optimized = JSON.parse(JSON.stringify(design));
        
        for (const rule of this.rules) {
            console.log(`Applying rule: ${rule.name}`);
            optimized = await rule.apply(optimized);
        }
        
        return optimized;
    }
    
    preventOverlaps(design) {
        // Simplified overlap prevention
        const newDesign = JSON.parse(JSON.stringify(design));
        
        for (let i = 0; i < newDesign.shapes.length; i++) {
            for (let j = i + 1; j < newDesign.shapes.length; j++) {
                const shape1 = newDesign.shapes[i];
                const shape2 = newDesign.shapes[j];
                
                if (this.checkOverlap(shape1, shape2)) {
                    // Move shape2 slightly
                    shape2.position.x += 0.5;
                    shape2.position.y += 0.5;
                }
            }
        }
        
        return newDesign;
    }
    
    checkOverlap(shape1, shape2) {
        // Simplified overlap check (axis-aligned bounding boxes)
        const left1 = shape1.position.x - shape1.size.width/2;
        const right1 = shape1.position.x + shape1.size.width/2;
        const top1 = shape1.position.y - shape1.size.height/2;
        const bottom1 = shape1.position.y + shape1.size.height/2;
        
        const left2 = shape2.position.x - shape2.size.width/2;
        const right2 = shape2.position.x + shape2.size.width/2;
        const top2 = shape2.position.y - shape2.size.height/2;
        const bottom2 = shape2.position.y + shape2.size.height/2;
        
        return !(right1 < left2 || left1 > right2 || bottom1 < top2 || top1 > bottom2);
    }
    
    fixDoorPlacement(design) {
        // Ensure doors are placed next to walls
        const newDesign = JSON.parse(JSON.stringify(design));
        
        const doors = newDesign.shapes.filter(s => s.type === 'door');
        const walls = newDesign.shapes.filter(s => s.type === 'wall');
        
        doors.forEach(door => {
            let nearWall = false;
            
            walls.forEach(wall => {
                const distance = Math.sqrt(
                    Math.pow(door.position.x - wall.position.x, 2) +
                    Math.pow(door.position.y - wall.position.y, 2)
                );
                
                if (distance < 1.5) {
                    nearWall = true;
                }
            });
            
            if (!nearWall) {
                // Move door to nearest wall
                if (walls.length > 0) {
                    door.position.x = walls[0].position.x;
                    door.position.y = walls[0].position.y;
                }
            }
        });
        
        return newDesign;
    }
    
    ensureWalkways(design) {
        // Ensure minimum walkway width (0.8m)
        // This is a simplified implementation
        const newDesign = JSON.parse(JSON.stringify(design));
        
        // In a real implementation, this would analyze paths between shapes
        // and adjust positions to maintain walkways
        
        return newDesign;
    }
}