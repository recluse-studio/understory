import { makeSecretProviderDefinitionRegistry } from "@undrstrytools/secret-provider-core/shared/definition";
import * as OnePassword from "@undrstrytools/secret-provider-onepassword/shared/definition";

export const builtInSecretProviderDefinitions = makeSecretProviderDefinitionRegistry([
  OnePassword.definition,
]);
