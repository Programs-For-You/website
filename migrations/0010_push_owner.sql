-- Each device belongs to the admin who turned notifications on. Turning off or deleting that admin stops their alerts.
-- Older rows have no owner and get no alerts until that admin opens /admin again (the page re-registers the device).
ALTER TABLE push_subscriptions ADD COLUMN user_id INTEGER REFERENCES users(id) ON DELETE CASCADE;
CREATE INDEX push_subscriptions_user ON push_subscriptions(user_id);
