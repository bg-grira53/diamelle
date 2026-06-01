-- Add new columns to phase_history table for stone setting phase

ALTER TABLE phase_history 
ADD COLUMN IF NOT EXISTS central_stones_count INTEGER,
ADD COLUMN IF NOT EXISTS surrounding_stones_count INTEGER,
ADD COLUMN IF NOT EXISTS final_product_weight DECIMAL(10, 3);

-- Verify columns were added
SELECT column_name, data_type 
FROM information_schema.columns 
WHERE table_name = 'phase_history' 
AND column_name IN ('central_stones_count', 'surrounding_stones_count', 'final_product_weight');