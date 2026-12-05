# Source only from isolated Linux test scripts. The directory is minted with mktemp.
cleanup_test_profile() {
  local original_status="$1" test_profile="$2" attempt
  [[ "$test_profile" =~ ^/tmp/phaircom-linux-test\.[[:alnum:]]{10}$ ]] || return 1
  for ((attempt=0; attempt<12; attempt++)); do
    if rm -rf -- "$test_profile" 2>/dev/null && [[ ! -e "$test_profile" ]]; then
      return "$original_status"
    fi
    sleep 0.15
  done
  printf '%s\n' 'Temporary Linux test profile could not be removed.' >&2
  if ((original_status != 0)); then return "$original_status"; fi
  return 1
}
