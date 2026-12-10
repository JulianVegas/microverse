import St from 'gi://St';
import Gio from 'gi://Gio';
import GLib from 'gi://GLib';

import {Extension} from
    'resource:///org/gnome/shell/extensions/extension.js';

import * as Main from
    'resource:///org/gnome/shell/ui/main.js';

export default class Microverse extends Extension {
    enable() {
        this._timer = 0;

        this._creature = {
            name: 'Aldrin',
            x: 120,
            direction: 1,
            speed: 24,
            resting: 0,
            age: 0
        };

        const sprite = Gio.icon_new_for_string(
            `${this.path}/assets/creature.svg`
        );

        this._actor = new St.Icon({
            gicon: sprite,
            icon_size: 48,
            reactive: false,
            can_focus: false
        });

        Main.layoutManager.addChrome(this._actor, {
            affectsStruts: false,
            trackFullscreen: true
        });

        this._updatePosition();

        this._lastTick = GLib.get_monotonic_time();

        this._timer = GLib.timeout_add(
            GLib.PRIORITY_DEFAULT,
            50,
            () => {
                const now = GLib.get_monotonic_time();

                const delta = Math.min(
                    (now - this._lastTick) / 1000000,
                    0.1
                );

                this._lastTick = now;

                this._updateCreature(delta);
                this._updatePosition();

                return GLib.SOURCE_CONTINUE;
            }
        );

        console.log('[Microverse] Aldrin has entered the world.');
    }

    _updateCreature(delta) {
        const creature = this._creature;
        const monitor = Main.layoutManager.primaryMonitor;

        if (!monitor)
            return;

        creature.age += delta;

        if (creature.resting > 0) {
            creature.resting -= delta;
            return;
        }

        creature.x +=
            creature.speed * creature.direction * delta;

        const minX = 80;
        const maxX = Math.max(minX, monitor.width - 70);

        if (creature.x >= maxX) {
            creature.x = maxX;
            creature.direction = -1;
        }

        if (creature.x <= minX) {
            creature.x = minX;
            creature.direction = 1;
        }

        if (Math.random() < 0.12 * delta)
            creature.direction *= -1;

        if (Math.random() < 0.15 * delta)
            creature.resting = 1 + Math.random() * 4;
    }

    _updatePosition() {
        const monitor = Main.layoutManager.primaryMonitor;

        if (!monitor || !this._actor)
            return;

        const creature = this._creature;

        const bob = creature.resting > 0
            ? 0
            : Math.abs(Math.sin(creature.age * 9)) * 3;

        this._actor.set_position(
            monitor.x + creature.x,
            monitor.y + monitor.height - 90 - bob
        );
    }

    disable() {
        if (this._timer) {
            GLib.Source.remove(this._timer);
            this._timer = 0;
        }

        if (this._actor) {
            Main.layoutManager.removeChrome(this._actor);
            this._actor.destroy();
            this._actor = null;
        }

        this._creature = null;

        console.log('[Microverse] World suspended.');
    }
}
