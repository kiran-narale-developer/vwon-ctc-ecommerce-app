import assert from "node:assert/strict";
import test from "node:test";
import {
  isAllowedUsername,
  studentPasswordFor,
  usernameToEmail,
} from "../lib/auth/usernames.js";

test("maps student usernames to synthetic emails", () => {
  assert.equal(usernameToEmail("Username1"), "username1@students.vwonctc.training");
  assert.equal(usernameToEmail("Username30"), "username30@students.vwonctc.training");
  assert.equal(usernameToEmail("Admin"), "admin@staff.vwonctc.training");
});

test("rejects unknown usernames", () => {
  assert.equal(isAllowedUsername("Username0"), false);
  assert.equal(isAllowedUsername("Username31"), false);
  assert.equal(isAllowedUsername("student1"), false);
  assert.equal(usernameToEmail("nobody"), null);
});

test("uses the documented training student passwords", () => {
  assert.equal(studentPasswordFor("Username1"), "password1");
  assert.equal(studentPasswordFor("Username30"), "password30");
});
