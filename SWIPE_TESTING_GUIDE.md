# Swipe Gesture Testing Guide

## Implementation Summary

Swipe gesture control has been successfully implemented for mobile players. The feature allows players to swipe left/right during a swing to control the horizontal direction of their shot.

### What Was Implemented

**Phase A: Core Swipe Detection** ✅
- Added `swipeStart` and `swipeTrajectory` tracking variables
- Created `getSwipeDirection(deltaX)` function to detect swipe direction based on 40px threshold
- Updated pointer event listeners (pointerdown, pointermove, pointerup) to track swipes

**Phase B: Hit Direction Application** ✅
- Updated `playerSwing(power, swipeDirection = 0)` to accept swipe direction
- Updated `playerTwoSwing(power, swipeDirection = 0)` to accept swipe direction
- Applied swipe direction to R.vx calculations for all hit qualities:
  - **Perfect**: `swipeDirection * 8 ± 1` (strong control)
  - **Normal**: `swipeDirection * 6 ± 2` (moderate control)
  - **Weak**: `swipeDirection * 4 ± 3` (less control)

**Phase C: Visual Feedback** ✅
- Created `drawSwipeIndicator()` function to display trajectory line and direction arrow
- Integrated into game loop for real-time feedback during swiping
- Shows animated arrows: ← (left swipe), → (right swipe), ↑ (no swipe)

## Testing Procedure

### Desktop Testing (1v1 Mode)

1. **Open the game** at `http://localhost:8000/Smash%20the%20Roach.html`
2. **Select 1v1 VS CPU mode** from the menu
3. **Start playing:**
   - Move your mouse to position the racket
   - **Swipe left test**: Click and drag the mouse ~50px to the left, then release → roach should shoot left
   - **Swipe right test**: Click and drag the mouse ~50px to the right, then release → roach should shoot right
   - **No swipe test**: Simple click without dragging → roach should shoot mostly straight
   - **Power affects distance**: Hold longer before swiping for more power

### Mobile Testing (1v1 Mode)

1. **Open game on mobile** at `http://localhost:8000/Smash%20the%20Roach.html`
2. **Select 1v1 VS CPU mode**
3. **Test swipes:**
   - **Swipe left**: Drag finger ~50px left on player racket → roach shoots left with visual indicator
   - **Swipe right**: Drag finger ~50px right on player racket → roach shoots right with visual indicator
   - **Tap only**: Tap without dragging → shoots straight
   - **Power control**: Hold longer (up to 1 second) before swiping for more power

### Desktop Testing (2-Player Mode)

1. **Select 2P LOCAL mode** from menu
2. **Player 1 (bottom, mouse control):**
   - Move mouse in bottom half
   - Swipe left/right before releasing to control direction
   - Click to swing
3. **Player 2 (top, keyboard A/D/W/S):**
   - Use A/D keys to move left/right
   - Use W/S to move toward/away from net
   - Press SPACE or ENTER to swing with default power (no swipe in keyboard mode)

### Mobile Testing (2-Player Mode)

1. **Select 2P LOCAL mode**
2. **Player 1 (bottom, first touch):**
   - Touch and drag in bottom half
   - Swipe left/right for direction control
   - Release to swing
3. **Player 2 (top, second simultaneous touch):**
   - Second player touches top half
   - Can swipe left/right independently
   - Release to swing
   - Multi-touch should work smoothly without interference

## Visual Feedback Testing

### Swipe Indicator Display

- **During swipe**: Yellow/gold trajectory line appears showing swipe path
- **Direction arrow**: Animated arrow shows detected direction (← → or ↑)
- **Line color**: `rgba(255,200,0,0.6)` - semi-transparent gold
- **Arrow color**: `rgba(255,200,0,0.8)` - brighter gold

### Expected Behavior

| Swipe | Delta | Direction | Result | Arrow |
|-------|-------|-----------|--------|-------|
| Left | < -40px | -1 | Shoots left | ← |
| Right | > 40px | +1 | Shoots right | → |
| None | -40 to 40px | 0 | Shoots straight | ↑ |

## Velocity Impact Testing

Test that swipe direction properly affects shot direction:

1. **Perfect hit + swipe left**: R.vx should be around -8 (highly directional left)
2. **Perfect hit + swipe right**: R.vx should be around +8 (highly directional right)
3. **Normal hit + swipe left**: R.vx should be around -6 ± 2 (moderately left)
4. **Weak hit + swipe left**: R.vx should be around -4 ± 3 (less precise)

## Quality of Hit Testing

Verify that hit quality still works independently of swipe:

- [ ] **Perfect hits** (within 45px of racket): ⭐ PERFECT! text, stronger velocity
- [ ] **Normal hits** (within 85px): Regular velocity
- [ ] **Weak hits** (within 115px): "weak hit" text, lower velocity
- [ ] **Misses** (beyond 115px): "MISS!" sound and popup

## CPU Compatibility

- [ ] CPU in 1v1 mode is unaffected by swipe feature
- [ ] CPU still uses its existing AI (no swipe control for AI)
- [ ] Game mode (1v1 vs 2P) doesn't affect swipe detection

## Backward Compatibility

- [ ] Existing tap-to-swing still works (tap without swiping = neutral direction)
- [ ] Power control via hold duration still works
- [ ] All menu controls unchanged
- [ ] Sound toggle still works
- [ ] Chaos events trigger normally

## Performance Testing

- [ ] Swipe tracking doesn't cause lag
- [ ] Visual indicator (line and arrow) renders smoothly
- [ ] Multi-touch in 2P mode is smooth
- [ ] Frame rate remains consistent during swiping

## Testing Checklist

### Core Functionality
- [ ] Swipe left shoots roach left (all qualities)
- [ ] Swipe right shoots roach right (all qualities)
- [ ] No swipe shoots roach relatively straight
- [ ] Swipe works in 1v1 mode
- [ ] Swipe works in 2-player mode
- [ ] Multi-touch doesn't interfere (2P)

### Visual Feedback
- [ ] Swipe indicator line appears during swipe
- [ ] Direction arrow displays correctly (←, →, or ↑)
- [ ] Visual feedback disappears on swing
- [ ] Trajectory line color is visible (gold)

### Game Logic
- [ ] Power still affects distance
- [ ] Quality (perfect/normal/weak) still applies
- [ ] Hit sounds play correctly
- [ ] Particles spawn at correct locations
- [ ] CPU unaffected (1v1)
- [ ] Score tracking works
- [ ] Game over detection works

### Edge Cases
- [ ] Swipe threshold boundary (~40px): Test 35px (should fail), 45px (should work)
- [ ] Very fast swipes: Quick left/right swipes work correctly
- [ ] Accidental swipes during positioning: Small movements shouldn't trigger direction
- [ ] Racket at court edges: Swipe still works when positioned near boundaries

## Troubleshooting

### Visual indicator not showing
- Check that `swipeTrajectory` is being set during `pointermove`
- Verify `drawSwipeIndicator()` is called in game loop (should be before `drawHUD()`)

### Swipe direction not applied
- Verify `playerSwing()` and `playerTwoSwing()` have `swipeDirection = 0` parameter
- Check that `getSwipeDirection()` is called correctly in `pointerup` handler
- Ensure `R.vx` calculation includes `swipeDirection` term

### Multi-touch issues (2P mode)
- Verify pointer IDs are tracked separately (`p1PointerId`, `p2PointerId`)
- Check that each pointer's swipe is calculated independently

## Notes

- Swipe detection uses a 40px minimum horizontal movement threshold
- 300ms time window is not enforced (can be added in future if needed)
- Visual feedback is optional and doesn't affect functionality
- Swipe direction is clamped to -1, 0, or +1 for consistency
- Z-axis velocity (R.vz) is not affected by swipe - only horizontal (R.vx)

## Future Enhancements

Potential improvements to consider:
1. Add time window check (300ms) to swipe detection
2. Add haptic feedback for mobile devices (vibration)
3. Show swipe difficulty indicator during training mode
4. Add combo meter that increases with directional accuracy
5. Allow configurable swipe sensitivity
